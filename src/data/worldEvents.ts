export type EventCategory =
  | "conflict"
  | "trade"
  | "energy"
  | "economics"
  | "politics"
  | "disaster";

export type EventSeverity = "low" | "medium" | "high";

/** How precisely an event was placed on the globe. */
export type LocationConfidence = "high" | "medium" | "low";

export type TimeHorizon = "Immediate" | "Short Term" | "Long Term";

export interface InvestorAnalysis {
  whyInvestorsCare: string;
  affectedSectors: string[];
  affectedCommodities: string[];
  bullishAssets: string[];
  bearishAssets: string[];
  timeHorizon: TimeHorizon[];
}

export interface WorldEvent {
  id: string;
  title: string;
  summary: string;
  latitude: number;
  longitude: number;
  country: string;
  region: string;
  category: EventCategory;
  severity: EventSeverity;
  source: string;
  timestamp: string;
  locationConfidence: LocationConfidence;
  analysis: InvestorAnalysis;
}

export const categoryColors: Record<EventCategory, string> = {
  conflict: "#ef4444",
  trade: "#38bdf8",
  energy: "#f59e0b",
  economics: "#22c55e",
  politics: "#a78bfa",
  disaster: "#f97316",
};

export const eventCategories: EventCategory[] = [
  "conflict",
  "trade",
  "energy",
  "economics",
  "politics",
  "disaster",
];

export const categoryLabels: Record<EventCategory, string> = {
  conflict: "Conflict",
  trade: "Trade",
  energy: "Energy",
  economics: "Economics",
  politics: "Politics",
  disaster: "Disaster",
};

export const worldEvents: WorldEvent[] = [
  {
    id: "red-sea-shipping-disruption",
    title: "Red Sea Shipping Disruption",
    summary:
      "Commercial shipping traffic through the Red Sea remains disrupted after attacks on cargo vessels.",
    latitude: 15.5527,
    longitude: 42.8791,
    country: "Yemen",
    region: "Middle East",
    category: "trade",
    severity: "high",
    source: "Mock global events feed",
    timestamp: "2026-06-10T14:00:00Z",
    locationConfidence: "high",
    analysis: {
      whyInvestorsCare:
        "Reduced shipping throughput can raise freight costs, lengthen delivery times, and place upward pressure on energy prices.",
      affectedSectors: ["Energy", "Shipping", "Airlines"],
      affectedCommodities: ["Oil", "Natural Gas"],
      bullishAssets: ["XLE", "SEA"],
      bearishAssets: ["JETS"],
      timeHorizon: ["Immediate", "Short Term"],
    },
  },
  {
    id: "taiwan-semiconductor-alert",
    title: "Taiwan Semiconductor Supply Watch",
    summary:
      "Regional tensions around Taiwan are keeping chip supply-chain risk in focus for global manufacturers.",
    latitude: 23.6978,
    longitude: 120.9605,
    country: "Taiwan",
    region: "Asia-Pacific",
    category: "politics",
    severity: "high",
    source: "Mock global events feed",
    timestamp: "2026-06-10T11:30:00Z",
    locationConfidence: "medium",
    analysis: {
      whyInvestorsCare:
        "Taiwan is central to advanced semiconductor manufacturing, so geopolitical stress can affect technology hardware, autos, and AI infrastructure sentiment.",
      affectedSectors: ["Semiconductors", "Technology", "Automotive"],
      affectedCommodities: ["Silicon"],
      bullishAssets: ["SOXX"],
      bearishAssets: ["TSM", "SMH"],
      timeHorizon: ["Short Term", "Long Term"],
    },
  },
  {
    id: "black-sea-security-alert",
    title: "Black Sea Security Alert",
    summary:
      "Renewed security incidents near Black Sea shipping corridors are raising concern around regional grain and energy logistics.",
    latitude: 46.4825,
    longitude: 30.7233,
    country: "Ukraine",
    region: "Europe",
    category: "conflict",
    severity: "high",
    source: "Mock global events feed",
    timestamp: "2026-06-10T10:10:00Z",
    locationConfidence: "high",
    analysis: {
      whyInvestorsCare:
        "Security risks around export routes can affect grain availability, shipping insurance costs, and European energy-market sentiment.",
      affectedSectors: ["Agriculture", "Shipping", "Energy"],
      affectedCommodities: ["Wheat", "Corn", "Oil"],
      bullishAssets: ["WEAT", "DBA"],
      bearishAssets: ["EUFN"],
      timeHorizon: ["Immediate", "Short Term"],
    },
  },
  {
    id: "panama-canal-drought",
    title: "Panama Canal Drought Constraints",
    summary:
      "Low water levels continue to limit canal transit capacity and complicate global shipping schedules.",
    latitude: 9.08,
    longitude: -79.68,
    country: "Panama",
    region: "Latin America",
    category: "disaster",
    severity: "medium",
    source: "Mock global events feed",
    timestamp: "2026-06-10T09:15:00Z",
    locationConfidence: "high",
    analysis: {
      whyInvestorsCare:
        "Canal constraints can reroute cargo, increase shipping costs, and affect companies with time-sensitive inventory chains.",
      affectedSectors: ["Shipping", "Retail", "Industrials"],
      affectedCommodities: ["Agricultural Goods"],
      bullishAssets: ["SEA"],
      bearishAssets: ["XRT"],
      timeHorizon: ["Short Term"],
    },
  },
  {
    id: "north-sea-energy-maintenance",
    title: "North Sea Energy Maintenance",
    summary:
      "Planned offshore maintenance is temporarily reducing regional oil and gas production capacity.",
    latitude: 58.5,
    longitude: 1.7,
    country: "United Kingdom",
    region: "Europe",
    category: "energy",
    severity: "medium",
    source: "Mock global events feed",
    timestamp: "2026-06-10T08:00:00Z",
    locationConfidence: "high",
    analysis: {
      whyInvestorsCare:
        "Temporary production dips can tighten nearby energy supply and influence European natural gas pricing expectations.",
      affectedSectors: ["Energy", "Utilities"],
      affectedCommodities: ["Oil", "Natural Gas"],
      bullishAssets: ["XLE", "UNG"],
      bearishAssets: ["EUFN"],
      timeHorizon: ["Immediate"],
    },
  },
  {
    id: "brazil-port-strike",
    title: "Brazil Port Strike",
    summary:
      "Labor disruptions at major export terminals are slowing commodity shipments from Brazil.",
    latitude: -23.9608,
    longitude: -46.3336,
    country: "Brazil",
    region: "Latin America",
    category: "trade",
    severity: "medium",
    source: "Mock global events feed",
    timestamp: "2026-06-09T18:45:00Z",
    locationConfidence: "high",
    analysis: {
      whyInvestorsCare:
        "Export delays can affect agricultural and iron ore flows, creating near-term pricing pressure for importers and downstream producers.",
      affectedSectors: ["Agriculture", "Materials", "Shipping"],
      affectedCommodities: ["Soybeans", "Iron Ore"],
      bullishAssets: ["DBA", "VALE"],
      bearishAssets: ["EWZ"],
      timeHorizon: ["Immediate", "Short Term"],
    },
  },
  {
    id: "nigeria-energy-output",
    title: "Nigeria Oil Output Disruption",
    summary:
      "Production interruptions in the Niger Delta are tightening regional crude supply and raising export concerns.",
    latitude: 9.082,
    longitude: 8.6753,
    country: "Nigeria",
    region: "Africa",
    category: "energy",
    severity: "medium",
    source: "Mock global events feed",
    timestamp: "2026-06-09T16:30:00Z",
    locationConfidence: "medium",
    analysis: {
      whyInvestorsCare:
        "Nigeria is a major crude exporter, so output disruptions can affect global oil supply balances and energy-sector sentiment.",
      affectedSectors: ["Energy", "Materials"],
      affectedCommodities: ["Oil"],
      bullishAssets: ["XLE"],
      bearishAssets: ["EEM"],
      timeHorizon: ["Immediate", "Short Term"],
    },
  },
  {
    id: "europe-rate-guidance",
    title: "European Rate Guidance Shift",
    summary:
      "Central bank commentary suggests policymakers may keep rates elevated while inflation remains sticky.",
    latitude: 50.1109,
    longitude: 8.6821,
    country: "Germany",
    region: "Europe",
    category: "economics",
    severity: "low",
    source: "Mock global events feed",
    timestamp: "2026-06-09T13:20:00Z",
    locationConfidence: "high",
    analysis: {
      whyInvestorsCare:
        "Higher-for-longer guidance can influence bond yields, bank margins, currency moves, and valuation pressure on rate-sensitive equities.",
      affectedSectors: ["Banks", "Real Estate", "Consumer Discretionary"],
      affectedCommodities: ["Gold"],
      bullishAssets: ["EUFN", "EUR"],
      bearishAssets: ["VNQ"],
      timeHorizon: ["Short Term", "Long Term"],
    },
  },
];
