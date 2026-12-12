
import "dotenv/config";

console.log("Testing Gemini...");

try {
  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/interactions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY
      },
      body: JSON.stringify({
        model: process.env.GEMINI_MODEL,
        input: "Say hello in one sentence.",
        store: false
      }),
      signal: AbortSignal.timeout(90000)
    }
  );

  const raw = await response.text();

  console.log("HTTP STATUS:", response.status);
  console.log("RAW RESPONSE:", raw || "(empty response)");

  if (!raw) {
    console.log("Gemini returned an empty response.");
    process.exitCode = 1;
  }
} catch (error) {
  console.error("REQUEST FAILED:", error.message);
}
