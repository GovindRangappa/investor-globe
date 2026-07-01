import { categoryColors, type EventCategory } from "@/data/worldEvents";

// A graphic key is either an event sub-type (e.g. "conflict-war") or a bare
// category used as the fallback when no sub-type keyword matches.
export type EventGraphicKey =
  | "conflict-war"
  | "conflict-protest"
  | "conflict"
  | "trade-embargo"
  | "trade-tariff"
  | "trade"
  | "energy-oil"
  | "energy"
  | "economics-markets"
  | "economics"
  | "politics-election"
  | "politics"
  | "disaster-storm"
  | "disaster";

interface SubtypeRule {
  key: EventGraphicKey;
  keywords: string[];
}

// Ordered, most-specific-first sub-type rules per category. The first rule
// whose keyword appears in the event text wins; otherwise the category
// default graphic (the bare category key) is used.
const subtypeRules: Record<EventCategory, SubtypeRule[]> = {
  conflict: [
    {
      key: "conflict-war",
      keywords: [
        "war",
        "invasion",
        "invade",
        "missile",
        "airstrike",
        "air strike",
        "offensive",
        "troops",
        "military",
        "combat",
        "shelling",
        "bombing",
        "drone strike",
        "fighting",
        "army",
      ],
    },
    {
      key: "conflict-protest",
      keywords: [
        "protest",
        "demonstration",
        "riot",
        "unrest",
        "clashes",
        "uprising",
      ],
    },
  ],
  trade: [
    {
      key: "trade-embargo",
      keywords: ["embargo", "blockade", "boycott", "export ban", "import ban"],
    },
    {
      key: "trade-tariff",
      keywords: ["tariff", "duties", "duty", "trade war", "levy"],
    },
  ],
  energy: [
    {
      key: "energy-oil",
      keywords: ["oil", "crude", "opec", "barrel", "refinery", "petroleum"],
    },
  ],
  economics: [
    {
      key: "economics-markets",
      keywords: [
        "market",
        "stocks",
        "equit",
        "selloff",
        "sell-off",
        "crash",
        "rally",
        "bond",
        "yield",
        "index",
        "nasdaq",
        "s&p",
        "dow",
      ],
    },
  ],
  politics: [
    {
      key: "politics-election",
      keywords: ["election", "vote", "ballot", "referendum", "campaign"],
    },
  ],
  disaster: [
    {
      key: "disaster-storm",
      keywords: [
        "storm",
        "hurricane",
        "typhoon",
        "cyclone",
        "flood",
        "tornado",
      ],
    },
  ],
};

export const graphicLabels: Record<EventGraphicKey, string> = {
  "conflict-war": "Armed Conflict",
  "conflict-protest": "Unrest / Protest",
  conflict: "Conflict",
  "trade-embargo": "Embargo / Blockade",
  "trade-tariff": "Tariffs",
  trade: "Trade",
  "energy-oil": "Oil & Crude",
  energy: "Energy",
  "economics-markets": "Markets",
  economics: "Economics",
  "politics-election": "Election",
  politics: "Politics",
  "disaster-storm": "Storm / Flood",
  disaster: "Disaster",
};

export const graphicAssets: Record<EventGraphicKey, string> = {
  "conflict-war": "/event-icons/conflict-war.png",
  "conflict-protest": "/event-icons/conflict-protest.png",
  conflict: "/event-icons/conflict.png",
  "trade-embargo": "/event-icons/trade-embargo.png",
  "trade-tariff": "/event-icons/trade-tariff.png",
  trade: "/event-icons/trade.png",
  "energy-oil": "/event-icons/energy-oil.png",
  energy: "/event-icons/energy.png",
  "economics-markets": "/event-icons/economics-markets.png",
  economics: "/event-icons/economics.png",
  "politics-election": "/event-icons/politics-election.png",
  politics: "/event-icons/politics.png",
  "disaster-storm": "/event-icons/disaster-storm.png",
  disaster: "/event-icons/disaster.png",
};

/** Soft radial glow used for the pulsing halo behind high-severity markers. */
export const haloAsset = "/event-icons/halo.png";

export interface EventGraphic {
  key: EventGraphicKey;
  label: string;
  asset: string;
  /** Category accent color (used to tint the pulsing halo). */
  color: string;
}

interface GraphicInput {
  category: EventCategory;
  title: string;
  summary?: string;
}

export function resolveEventGraphic(event: GraphicInput): EventGraphic {
  const haystack = `${event.title} ${event.summary ?? ""}`.toLowerCase();
  const rules = subtypeRules[event.category] ?? [];

  let key: EventGraphicKey = event.category;
  for (const rule of rules) {
    if (rule.keywords.some((keyword) => haystack.includes(keyword))) {
      key = rule.key;
      break;
    }
  }

  return {
    key,
    label: graphicLabels[key],
    asset: graphicAssets[key],
    color: categoryColors[event.category],
  };
}
