
import "dotenv/config";

const response = await fetch(
  "https://generativelanguage.googleapis.com/v1beta/models",
  {
    headers: {
      "x-goog-api-key": process.env.GEMINI_API_KEY
    }
  }
);

const data = await response.json();

if (!response.ok) {
  console.log("Error:", data);
} else {
  const models = (data.models || [])
    .filter(model =>
      model.supportedGenerationMethods?.includes("generateContent")
    );

  console.log("Available models:");
  models.forEach(model => console.log(model.name));
}
