import type {
  EventCategory,
  EventSeverity,
  InvestorAnalysis,
  LocationConfidence,
  WorldEvent,
} from "@/data/worldEvents";
import type { GdeltArticle } from "@/lib/gdelt";
import {
  createGeocodingStats,
  resolveArticleLocation,
  type GeocodingStats,
} from "@/lib/geocoding";

export type { GeocodingStats };

const categoryKeywordMap: Record<EventCategory, string[]> = {
  conflict: [
    "attack",
    "war",
    "missile",
    "military",
    "conflict",
    "security",
    "strike",
  ],
  trade: ["trade", "tariff", "shipping", "port", "export", "import", "canal"],
  energy: ["oil", "gas", "lng", "energy", "pipeline", "opec", "crude"],
  economics: [
    "inflation",
    "rates",
    "central bank",
    "economy",
    "growth",
    "recession",
    "jobs",
  ],
  politics: ["election", "government", "minister", "policy", "sanction"],
  disaster: ["drought", "earthquake", "flood", "storm", "wildfire", "disaster"],
};

const categoryAnalysis: Record<EventCategory, InvestorAnalysis> = {
  conflict: {
    whyInvestorsCare:
      "Conflict-related news can shift risk sentiment, disrupt regional logistics, and affect energy or commodity supply expectations.",
    affectedSectors: ["Energy", "Defense", "Shipping"],
    affectedCommodities: ["Oil", "Gold"],
    bullishAssets: ["XLE", "ITA", "GLD"],
    bearishAssets: ["JETS", "EEM"],
    timeHorizon: ["Immediate", "Short Term"],
  },
  trade: {
    whyInvestorsCare:
      "Trade disruptions can raise transport costs, delay inventories, and affect companies with global supply-chain exposure.",
    affectedSectors: ["Shipping", "Industrials", "Retail"],
    affectedCommodities: ["Oil"],
    bullishAssets: ["SEA"],
    bearishAssets: ["XRT", "JETS"],
    timeHorizon: ["Immediate", "Short Term"],
  },
  energy: {
    whyInvestorsCare:
      "Energy events can influence oil and gas prices, inflation expectations, and margins for energy-sensitive industries.",
    affectedSectors: ["Energy", "Utilities", "Airlines"],
    affectedCommodities: ["Oil", "Natural Gas"],
    bullishAssets: ["XLE", "UNG"],
    bearishAssets: ["JETS"],
    timeHorizon: ["Immediate", "Short Term"],
  },
  economics: {
    whyInvestorsCare:
      "Economic data and policy signals can influence interest rates, currencies, equity valuations, and credit conditions.",
    affectedSectors: ["Banks", "Real Estate", "Consumer Discretionary"],
    affectedCommodities: ["Gold"],
    bullishAssets: ["XLF", "UUP"],
    bearishAssets: ["VNQ"],
    timeHorizon: ["Short Term", "Long Term"],
  },
  politics: {
    whyInvestorsCare:
      "Political developments can change regulatory expectations, trade policy, fiscal spending, and country-specific risk premiums.",
    affectedSectors: ["Technology", "Defense", "Financials"],
    affectedCommodities: ["Gold"],
    bullishAssets: ["ITA"],
    bearishAssets: ["EEM"],
    timeHorizon: ["Short Term", "Long Term"],
  },
  disaster: {
    whyInvestorsCare:
      "Natural disasters can disrupt production, transportation, insurance markets, and regional commodity supply.",
    affectedSectors: ["Insurance", "Utilities", "Agriculture"],
    affectedCommodities: ["Agricultural Goods"],
    bullishAssets: ["DBA"],
    bearishAssets: ["KIE"],
    timeHorizon: ["Immediate", "Short Term"],
  },
};

function normalizeText(value: string) {
  return value.toLowerCase();
}

function findLocation(article: GdeltArticle) {
  return resolveArticleLocation(article);
}

function inferCategory(title: string): EventCategory {
  const normalizedTitle = normalizeText(title);

  for (const [category, keywords] of Object.entries(categoryKeywordMap) as [
    EventCategory,
    string[],
  ][]) {
    if (keywords.some((keyword) => normalizedTitle.includes(keyword))) {
      return category;
    }
  }

  return "economics";
}

function inferSeverity(title: string, category: EventCategory): EventSeverity {
  const normalizedTitle = normalizeText(title);
  const highSeverityTerms = [
    "attack",
    "war",
    "missile",
    "crisis",
    "emergency",
    "sanction",
    "surge",
  ];

  if (
    category === "conflict" ||
    highSeverityTerms.some((term) => normalizedTitle.includes(term))
  ) {
    return "high";
  }

  if (category === "disaster" || category === "energy" || category === "trade") {
    return "medium";
  }

  return "low";
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 72);
}

function cleanTitle(value: string) {
  return value
    .replace(/\s+([.,!?;:%])/g, "$1")
    .replace(/(\d)\.\s+(\d)/g, "$1.$2")
    .replace(/\s+/g, " ")
    .trim();
}

function formatSeenDate(seendate?: string) {
  if (!seendate) return new Date().toISOString();

  if (/^\d{14}$/.test(seendate)) {
    const year = seendate.slice(0, 4);
    const month = seendate.slice(4, 6);
    const day = seendate.slice(6, 8);
    const hour = seendate.slice(8, 10);
    const minute = seendate.slice(10, 12);
    const second = seendate.slice(12, 14);
    return `${year}-${month}-${day}T${hour}:${minute}:${second}Z`;
  }

  const parsed = new Date(seendate);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString();
  }

  return new Date().toISOString();
}

// GDELT articles only resolve to a country-level coordinate, so many events
// land on the exact same point. Spread co-located events around a small ring
// so each one is individually visible and clickable when zoomed in.
function spreadOverlappingEvents(events: WorldEvent[]): WorldEvent[] {
  const groups = new Map<string, WorldEvent[]>();

  for (const event of events) {
    const key = `${event.latitude.toFixed(2)},${event.longitude.toFixed(2)}`;
    const group = groups.get(key);
    if (group) {
      group.push(event);
    } else {
      groups.set(key, [event]);
    }
  }

  for (const group of groups.values()) {
    if (group.length <= 1) continue;

    const radius = 0.9 + group.length * 0.08;

    group.forEach((event, index) => {
      const angle = (2 * Math.PI * index) / group.length;
      event.latitude += radius * Math.sin(angle);
      event.longitude += radius * Math.cos(angle);
    });
  }

  return events;
}

export interface NormalizeGdeltResult {
  events: WorldEvent[];
  stats: GeocodingStats;
}

export function normalizeGdeltArticlesToWorldEvents(
  articles: GdeltArticle[]
): NormalizeGdeltResult {
  const seen = new Set<string>();
  const unmappedTitles: string[] = [];
  const mappedByConfidence: Record<LocationConfidence, number> = {
    high: 0,
    medium: 0,
    low: 0,
  };

  const events = articles
    .map((article, index): WorldEvent | null => {
      const title = article.title ? cleanTitle(article.title) : "";
      if (!title) return null;

      const resolved = findLocation(article);
      if (!resolved) {
        unmappedTitles.push(title);
        return null;
      }

      const dedupeKey = normalizeText(title);
      if (seen.has(dedupeKey)) return null;
      seen.add(dedupeKey);

      mappedByConfidence[resolved.confidence] += 1;

      const category = inferCategory(title);
      const severity = inferSeverity(title, category);
      const source = article.domain
        ? `GDELT / ${article.domain}`
        : "GDELT Doc API";

      return {
        id: `gdelt-${slugify(title)}-${index}`,
        title,
        summary: title,
        latitude: resolved.hint.latitude,
        longitude: resolved.hint.longitude,
        country: resolved.hint.country,
        region: resolved.hint.region,
        category,
        severity,
        source,
        timestamp: formatSeenDate(article.seendate),
        locationConfidence: resolved.confidence,
        analysis: categoryAnalysis[category],
      };
    })
    .filter((event): event is WorldEvent => Boolean(event))
    .slice(0, 30);

  return {
    events: spreadOverlappingEvents(events),
    stats: createGeocodingStats(
      articles.length,
      unmappedTitles,
      mappedByConfidence
    ),
  };
}
