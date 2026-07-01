import type { LocationConfidence } from "@/data/worldEvents";
import {
  allLocationHints,
  locationHintById,
  sourceCountryToHintId,
  type LocationHint,
} from "@/data/locationHints";
import type { GdeltArticle } from "@/lib/gdelt";

export interface GeocodingStats {
  fetched: number;
  mapped: number;
  dropped: number;
  byConfidence: Record<LocationConfidence, number>;
  topUnmapped: string[];
}

export interface ResolvedLocation {
  hint: LocationHint;
  confidence: LocationConfidence;
  method: "keyword" | "sourcecountry";
}

function normalizeText(value: string) {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function keywordMatches(haystack: string, keyword: string) {
  const normalizedKeyword = keyword.trim().toLowerCase();
  if (!normalizedKeyword) return false;

  if (normalizedKeyword.length <= 3) {
    const pattern = new RegExp(
      `(?:^|[\\s,.:;()\\[\\/"'-])${escapeRegExp(normalizedKeyword)}(?:$|[\\s,.:;()\\[\\/"'-])`
    );
    return pattern.test(haystack);
  }

  return haystack.includes(normalizedKeyword);
}

function confidenceForHint(
  hint: LocationHint,
  method: ResolvedLocation["method"]
): LocationConfidence {
  if (method === "sourcecountry") return "low";
  if (hint.precision === "city" || hint.precision === "chokepoint") {
    return "high";
  }
  return "medium";
}

function findBestKeywordMatch(haystack: string): ResolvedLocation | null {
  let best: { hint: LocationHint; keywordLength: number } | null = null;

  for (const hint of allLocationHints) {
    for (const keyword of hint.keywords) {
      if (!keywordMatches(haystack, keyword)) continue;

      const keywordLength = keyword.trim().length;
      if (
        !best ||
        keywordLength > best.keywordLength ||
        (keywordLength === best.keywordLength &&
          (hint.precision === "city" || hint.precision === "chokepoint"))
      ) {
        best = { hint, keywordLength };
      }
    }
  }

  if (!best) return null;

  return {
    hint: best.hint,
    confidence: confidenceForHint(best.hint, "keyword"),
    method: "keyword",
  };
}

function findSourceCountryMatch(sourceCountry?: string): ResolvedLocation | null {
  if (!sourceCountry) return null;

  const normalized = normalizeText(sourceCountry);
  const hintId = sourceCountryToHintId[normalized];
  if (!hintId) return null;

  const hint = locationHintById.get(hintId);
  if (!hint) return null;

  return {
    hint,
    confidence: "low",
    method: "sourcecountry",
  };
}

export function resolveArticleLocation(
  article: GdeltArticle
): ResolvedLocation | null {
  const titleHaystack = normalizeText(
    [article.title, article.domain].filter(Boolean).join(" ")
  );

  const keywordMatch = findBestKeywordMatch(titleHaystack);
  if (keywordMatch) return keywordMatch;

  return findSourceCountryMatch(article.sourcecountry);
}

export function createGeocodingStats(
  fetched: number,
  unmappedTitles: string[],
  mappedByConfidence: Record<LocationConfidence, number>
): GeocodingStats {
  const mapped = Object.values(mappedByConfidence).reduce(
    (total, count) => total + count,
    0
  );

  return {
    fetched,
    mapped,
    dropped: fetched - mapped,
    byConfidence: mappedByConfidence,
    topUnmapped: unmappedTitles.slice(0, 10),
  };
}

export function logGeocodingStats(stats: GeocodingStats) {
  const { high, medium, low } = stats.byConfidence;
  console.info(
    `[geocoding] mapped ${stats.mapped}/${stats.fetched} (${stats.dropped} dropped) — high:${high} medium:${medium} low:${low}`
  );

  if (stats.topUnmapped.length > 0) {
    console.info(
      `[geocoding] unmapped sample: ${stats.topUnmapped.slice(0, 5).join(" | ")}`
    );
  }
}
