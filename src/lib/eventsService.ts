import { worldEvents, type WorldEvent } from "@/data/worldEvents";
import {
  fetchGdeltArticles,
  GdeltRequestError,
  type GdeltArticle,
} from "@/lib/gdelt";
import {
  normalizeGdeltArticlesToWorldEvents,
  type GeocodingStats,
} from "@/lib/eventNormalization";
import { logGeocodingStats } from "@/lib/geocoding";

export type EventsSource = "live" | "cache" | "stale" | "mock";

export interface EventsResult {
  events: WorldEvent[];
  source: EventsSource;
  fetchedAt: string;
  rawArticleCount: number;
  geocoding?: GeocodingStats;
  error?: string;
}

interface CacheEntry {
  articles: GdeltArticle[];
  events: WorldEvent[];
  geocoding: GeocodingStats;
  fetchedAt: number;
}

// In-memory cache persists for the lifetime of the server process. Repeated
// page loads / refreshes within the TTL reuse this instead of re-hitting GDELT.
let cache: CacheEntry | null = null;

const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_RETRIES = 2;
const RETRY_BASE_DELAY_MS = 1200;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(): Promise<GdeltArticle[]> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      return await fetchGdeltArticles();
    } catch (error) {
      lastError = error;

      const isRateLimited =
        error instanceof GdeltRequestError && error.status === 429;

      // Only a rate-limit is worth waiting out; other errors fail fast.
      if (!isRateLimited || attempt === MAX_RETRIES) {
        break;
      }

      const delay = RETRY_BASE_DELAY_MS * (attempt + 1);
      await sleep(delay);
    }
  }

  throw lastError;
}

export async function getWorldEvents(
  options: { forceRefresh?: boolean } = {}
): Promise<EventsResult> {
  const now = Date.now();

  const cacheIsFresh =
    cache !== null && now - cache.fetchedAt < CACHE_TTL_MS;

  if (!options.forceRefresh && cacheIsFresh && cache) {
    return {
      events: cache.events,
      source: "cache",
      fetchedAt: new Date(cache.fetchedAt).toISOString(),
      rawArticleCount: cache.articles.length,
      geocoding: cache.geocoding,
    };
  }

  try {
    const articles = await fetchWithRetry();
    const { events, stats } = normalizeGdeltArticlesToWorldEvents(articles);
    logGeocodingStats(stats);

    // Only overwrite the cache when we got usable, mappable events. This keeps
    // a previously good result available if a later fetch returns junk.
    if (events.length > 0) {
      cache = { articles, events, geocoding: stats, fetchedAt: now };

      return {
        events,
        source: "live",
        fetchedAt: new Date(now).toISOString(),
        rawArticleCount: articles.length,
        geocoding: stats,
      };
    }

    if (cache) {
      return {
        events: cache.events,
        source: "stale",
        fetchedAt: new Date(cache.fetchedAt).toISOString(),
        rawArticleCount: cache.articles.length,
        geocoding: cache.geocoding,
        error: "Live feed returned no mappable events; serving cached data.",
      };
    }

    return {
      events: worldEvents,
      source: "mock",
      fetchedAt: new Date(now).toISOString(),
      rawArticleCount: articles.length,
      geocoding: stats,
      error: "Live feed returned no mappable events.",
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch live events.";

    // Prefer real-but-stale data over mock when the live call fails.
    if (cache) {
      return {
        events: cache.events,
        source: "stale",
        fetchedAt: new Date(cache.fetchedAt).toISOString(),
        rawArticleCount: cache.articles.length,
        geocoding: cache.geocoding,
        error: message,
      };
    }

    return {
      events: worldEvents,
      source: "mock",
      fetchedAt: new Date(now).toISOString(),
      rawArticleCount: 0,
      error: message,
    };
  }
}
