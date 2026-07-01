import type {
  InvestorAnalysis,
  TimeHorizon,
  WorldEvent,
} from "@/data/worldEvents";
import {
  generateGeminiJson,
  GeminiError,
  type GeminiFailureReason,
} from "@/lib/gemini";

export type InvestorBriefSource = "gemini" | "cache" | "fallback";

export type InvestorBriefReason = GeminiFailureReason | "parse-error" | "unknown";

export interface InvestorBrief {
  summary: string;
  analysis: InvestorAnalysis;
}

export interface InvestorBriefResult {
  brief: InvestorBrief;
  source: InvestorBriefSource;
  generatedAt: string;
  error?: string;
  reason?: InvestorBriefReason;
}

const reasonLabels: Record<InvestorBriefReason, string> = {
  "missing-key": "Gemini API key not configured",
  "rate-limited": "Gemini rate limit reached",
  safety: "Gemini safety filter blocked this event",
  empty: "Gemini returned an empty response",
  "api-error": "Gemini API error",
  network: "Network error contacting Gemini",
  "parse-error": "Gemini returned unparsable output",
  unknown: "Unknown error generating brief",
};

export function describeBriefReason(reason?: InvestorBriefReason) {
  if (!reason) return null;
  return reasonLabels[reason];
}

class BriefParseError extends Error {}

interface RawGeminiBrief {
  summary?: unknown;
  whyInvestorsCare?: unknown;
  affectedSectors?: unknown;
  affectedCommodities?: unknown;
  bullishAssets?: unknown;
  bearishAssets?: unknown;
  timeHorizon?: unknown;
}

const briefCache = new Map<string, InvestorBriefResult>();
const timeHorizons: TimeHorizon[] = ["Immediate", "Short Term", "Long Term"];

function fallbackBrief(event: WorldEvent): InvestorBrief {
  return {
    summary: event.summary,
    analysis: event.analysis,
  };
}

function stringArray(value: unknown, fallback: string[], limit = 5) {
  if (!Array.isArray(value)) return fallback;

  const cleaned = value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, limit);

  return cleaned.length > 0 ? cleaned : fallback;
}

function normalizeTimeHorizon(value: unknown, fallback: TimeHorizon[]) {
  if (!Array.isArray(value)) return fallback;

  const cleaned = value.filter((item): item is TimeHorizon =>
    timeHorizons.includes(item as TimeHorizon)
  );

  return cleaned.length > 0 ? cleaned : fallback;
}

function parseGeminiBrief(text: string, event: WorldEvent): InvestorBrief {
  // Defend against occasional markdown-fenced JSON (```json ... ```).
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();

  let parsed: RawGeminiBrief;
  try {
    parsed = JSON.parse(cleaned) as RawGeminiBrief;
  } catch {
    throw new BriefParseError("Gemini returned unparsable JSON.");
  }

  return {
    summary:
      typeof parsed.summary === "string" && parsed.summary.trim()
        ? parsed.summary.trim()
        : event.summary,
    analysis: {
      whyInvestorsCare:
        typeof parsed.whyInvestorsCare === "string" &&
        parsed.whyInvestorsCare.trim()
          ? parsed.whyInvestorsCare.trim()
          : event.analysis.whyInvestorsCare,
      affectedSectors: stringArray(
        parsed.affectedSectors,
        event.analysis.affectedSectors
      ),
      affectedCommodities: stringArray(
        parsed.affectedCommodities,
        event.analysis.affectedCommodities
      ),
      bullishAssets: stringArray(parsed.bullishAssets, event.analysis.bullishAssets),
      bearishAssets: stringArray(parsed.bearishAssets, event.analysis.bearishAssets),
      timeHorizon: normalizeTimeHorizon(
        parsed.timeHorizon,
        event.analysis.timeHorizon
      ),
    },
  };
}

function buildPrompt(event: WorldEvent) {
  return `You are an educational market analyst for Investor Globe.

Convert this global news event into a concise investor brief for retail investors.

Rules:
- Educational tone only. Do not give financial advice.
- Do not predict prices or tell users what to buy/sell.
- Be plain-English and beginner-friendly.
- If specific ETFs/assets are uncertain, use broad examples and keep them plausible.
- Return ONLY valid JSON. No markdown. No commentary.

JSON shape:
{
  "summary": "One sentence explaining what happened.",
  "whyInvestorsCare": "Two concise sentences explaining possible market relevance.",
  "affectedSectors": ["Sector 1", "Sector 2"],
  "affectedCommodities": ["Commodity 1"],
  "bullishAssets": ["Example ETF or asset"],
  "bearishAssets": ["Example ETF or asset"],
  "timeHorizon": ["Immediate", "Short Term"]
}

Allowed timeHorizon values: "Immediate", "Short Term", "Long Term".

Event:
Title: ${event.title}
Summary: ${event.summary}
Location: ${event.country}, ${event.region}
Category: ${event.category}
Severity: ${event.severity}
Source: ${event.source}
Timestamp: ${event.timestamp}`;
}

export async function getInvestorBrief(
  event: WorldEvent
): Promise<InvestorBriefResult> {
  const cacheKey = event.id;
  const cached = briefCache.get(cacheKey);

  if (cached) {
    return {
      ...cached,
      source: "cache",
    };
  }

  try {
    const text = await generateGeminiJson(buildPrompt(event));
    const brief = parseGeminiBrief(text, event);
    const result: InvestorBriefResult = {
      brief,
      source: "gemini",
      generatedAt: new Date().toISOString(),
    };

    briefCache.set(cacheKey, result);
    return result;
  } catch (error) {
    const reason: InvestorBriefReason =
      error instanceof GeminiError
        ? error.reason
        : error instanceof BriefParseError
          ? "parse-error"
          : "unknown";

    console.warn(
      `[analysis] Falling back to template for "${event.title}" (${reason}): ${
        error instanceof Error ? error.message : "unknown error"
      }`
    );

    return {
      brief: fallbackBrief(event),
      source: "fallback",
      generatedAt: new Date().toISOString(),
      reason,
      error:
        error instanceof Error
          ? error.message
          : "Failed to generate investor brief.",
    };
  }
}
