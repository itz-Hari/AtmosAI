
import { Router } from "express";

const router = Router();

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const WEATHER_BASE = "https://api.openweathermap.org/data/2.5";

// Fetch live weather for any city requested by the AI
async function getCityWeather(city) {
  const key = process.env.WEATHER_API_KEY;

  if (!key) {
    throw new Error("Weather API key is not configured.");
  }

  const getData = async (endpoint) => {
    const url = new URL(`${WEATHER_BASE}/${endpoint}`);

    url.searchParams.set("q", city);
    url.searchParams.set("appid", key);
    url.searchParams.set("units", "metric");

    const response = await fetch(url, {
      signal: AbortSignal.timeout(15000)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to retrieve weather."
      );
    }

    return data;
  };

  const [current, rawForecast] = await Promise.all([
    getData("weather"),
    getData("forecast")
  ]);

  const forecast = (rawForecast.list || [])
    .filter(item => item.dt_txt.includes("12:00:00"))
    .slice(0, 5)
    .map(item => ({
      date: item.dt_txt,
      temperatureC: item.main.temp,
      minC: item.main.temp_min,
      maxC: item.main.temp_max,
      condition: item.weather?.[0]?.description
    }));

  return {
    city: current.name,
    country: current.sys?.country,
    temperatureC: current.main?.temp,
    feelsLikeC: current.main?.feels_like,
    condition: current.weather?.[0]?.description,
    humidity: current.main?.humidity,
    windSpeedMps: current.wind?.speed,
    forecast
  };
}

// Send a request to Groq
async function askGroq(messages, tools = []) {
  const response = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
      messages,
      ...(tools.length ? {
        tools,
        tool_choice: "auto"
      } : {}),
      max_completion_tokens: 1000
    }),
    signal: AbortSignal.timeout(45000)
  });

  const raw = await response.text();

  let data;

  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    throw new Error("Groq returned an invalid response.");
  }

  if (!response.ok) {
    console.error("Groq API error:", response.status, data);
    throw new Error(
      data.error?.message || "Groq request failed."
    );
  }

  return data;
}

const tools = [
  {
    type: "function",
    function: {
      name: "get_weather",
      description:
        "Get real-time weather and a five-day forecast for a city. Use this whenever the user asks about weather in a city, including another city such as Madurai, Chennai, or New York.",
      parameters: {
        type: "object",
        properties: {
          city: {
            type: "string",
            description: "The city name to check."
          }
        },
        required: ["city"],
        additionalProperties: false
      }
    }
  }
];

router.post("/chat", async (req, res) => {
  try {
    const key = process.env.GROQ_API_KEY;

    if (!key) {
      return res.status(503).json({
        error: "GROQ_API_KEY is missing from backend/.env."
      });
    }

    const {
      message,
      history = [],
      weather = null,
      forecast = []
    } = req.body || {};

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Please enter a message."
      });
    }

    if (message.length > 1200) {
      return res.status(400).json({
        error: "Message is too long."
      });
    }

    // Current weather from the main search box
    const currentWeather = weather
      ? {
          ...weather,
          forecast
        }
      : null;

    const systemMessage = {
      role: "system",
      content: `
You are Weather AI, a friendly conversational weather assistant.

You can have normal conversations, answer greetings,
and answer general everyday questions.

WEATHER RULES:

1. The current searched city and weather data are provided below.
2. If the user asks about the current city using words like
   "here", "this city", or "my weather", use that data.
3. If the user mentions another city, call the get_weather
   tool to retrieve its real weather.
4. If the user asks a follow-up like "what about Madurai?",
   understand the city from the conversation and use the tool.
5. Never invent temperatures, weather conditions or forecasts.
6. If the weather tool fails, explain that you couldn't
   retrieve the city's weather.
7. Remember which city was most recently discussed in the
   conversation.
8. Answer naturally, like a normal AI assistant.
9. Do not unnecessarily ask the user to search another city
   in the main search box.

CURRENT MAIN SEARCH WEATHER:
${JSON.stringify(currentWeather)}
`
    };

    const safeHistory = Array.isArray(history)
      ? history
          .slice(-10)
          .filter(item =>
            ["user", "assistant"].includes(item?.role) &&
            typeof item?.content === "string"
          )
          .map(item => ({
            role: item.role,
            content: item.content.slice(0, 1200)
          }))
      : [];

    const messages = [
      systemMessage,
      ...safeHistory,
      { role: "user", content: message.trim() }
    ];

    console.log("Sending request to Groq...");

    // First AI response: it may request a weather lookup
    const firstResponse = await askGroq(messages, tools);

    const assistantMessage = firstResponse.choices?.[0]?.message;

    if (!assistantMessage) {
      throw new Error("Groq returned an empty response.");
    }

    const toolCalls = assistantMessage.tool_calls || [];

    // If the AI requests weather, execute the requested tool
    if (toolCalls.length > 0) {
      messages.push(assistantMessage);

      for (const toolCall of toolCalls) {
        if (toolCall.function?.name !== "get_weather") {
          continue;
        }

        let args;

        try {
          args = JSON.parse(toolCall.function.arguments);
        } catch {
          throw new Error("Invalid weather tool arguments.");
        }

        const city = String(args.city || "").trim();

        if (!city || city.length > 100) {
          throw new Error("Please provide a valid city name.");
        }

        console.log("Fetching live weather for:", city);

        try {
          const result = await getCityWeather(city);

          messages.push({
            role: "tool",
            tool_call_id: toolCall.id,
            content: JSON.stringify({
              success: true,
              weather: result
            })
          });
        } catch (error) {
          messages.push({
            role: "tool",
            tool_call_id: toolCall.id,
            content: JSON.stringify({
              success: false,
              error: error.message
            })
          });
        }
      }

      // Second AI response: explain the actual weather result
      const finalResponse = await askGroq(messages);

      const reply =
        finalResponse.choices?.[0]?.message?.content?.trim();

      if (!reply) {
        throw new Error("Groq returned an empty final response.");
      }

      console.log("Groq weather conversation completed.");

      return res.json({ reply });
    }

    const reply = assistantMessage.content?.trim();

    if (!reply) {
      throw new Error("Groq returned an empty response.");
    }

    console.log("Groq response received successfully.");

    return res.json({ reply });

  } catch (error) {
    console.error("Weather AI backend error:", error);

    return res.status(502).json({
      error: error.message || "Unable to get an AI response."
    });
  }
});

export default router;
