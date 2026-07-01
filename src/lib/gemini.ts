export type GeminiFailureReason =
  | "missing-key"
  | "rate-limited"
  | "safety"
  | "empty"
  | "api-error"
  | "network";

export class GeminiError extends Error {
  constructor(
    message: string,
    public readonly reason: GeminiFailureReason
  ) {
    super(message);
    this.name = "GeminiError";
  }
}

interface GeminiGenerateContentResponse {
  promptFeedback?: {
    blockReason?: string;
  };
  candidates?: Array<{
    finishReason?: string;
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
}

const GEMINI_API_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

const SAFETY_FINISH_REASONS = new Set([
  "SAFETY",
  "PROHIBITED_CONTENT",
  "BLOCKLIST",
  "SPII",
  "RECITATION",
]);

export async function generateGeminiJson(prompt: string) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new GeminiError("GEMINI_API_KEY is not configured.", "missing-key");
  }

  const model = process.env.GEMINI_MODEL ?? "gemini-3.5-flash";

  let response: Response;
  try {
    response = await fetch(
      `${GEMINI_API_BASE_URL}/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.25,
            responseMimeType: "application/json",
          },
        }),
      }
    );
  } catch (error) {
    throw new GeminiError(
      `Network error contacting Gemini: ${
        error instanceof Error ? error.message : "unknown"
      }`,
      "network"
    );
  }

  if (!response.ok) {
    const detail = await response.text();
    const reason: GeminiFailureReason =
      response.status === 429 ? "rate-limited" : "api-error";
    throw new GeminiError(
      `Gemini request failed with ${response.status}: ${detail.slice(0, 240)}`,
      reason
    );
  }

  const data = (await response.json()) as GeminiGenerateContentResponse;

  const blockReason = data.promptFeedback?.blockReason;
  const finishReason = data.candidates?.[0]?.finishReason;

  if (
    blockReason ||
    (finishReason && SAFETY_FINISH_REASONS.has(finishReason))
  ) {
    throw new GeminiError(
      `Gemini blocked the response (${blockReason ?? finishReason}).`,
      "safety"
    );
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new GeminiError("Gemini returned an empty response.", "empty");
  }

  return text;
}
