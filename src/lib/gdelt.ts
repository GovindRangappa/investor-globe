export interface GdeltArticle {
  url?: string;
  url_mobile?: string;
  title?: string;
  seendate?: string;
  socialimage?: string;
  domain?: string;
  language?: string;
  sourcecountry?: string;
}

interface GdeltDocResponse {
  articles?: GdeltArticle[];
}

export class GdeltRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "GdeltRequestError";
  }
}

const GDELT_DOC_API_URL = "https://api.gdeltproject.org/api/v2/doc/doc";

const DEFAULT_QUERY = [
  "conflict",
  "trade",
  "energy",
  "economy",
  "inflation",
  "shipping",
  "oil",
  "sanctions",
  "drought",
  "election",
].join(" OR ");

export async function fetchGdeltArticles() {
  const params = new URLSearchParams({
    query: `(${DEFAULT_QUERY}) sourcelang:English`,
    mode: "ArtList",
    format: "json",
    maxrecords: "35",
    sort: "HybridRel",
    timespan: "48h",
  });

  const response = await fetch(`${GDELT_DOC_API_URL}?${params.toString()}`, {
    next: { revalidate: 300 },
    headers: {
      Accept: "application/json",
      "User-Agent": "InvestorGlobeMVP/0.1",
    },
  });

  if (!response.ok) {
    throw new GdeltRequestError(
      `GDELT request failed with ${response.status}`,
      response.status
    );
  }

  const data = (await response.json()) as GdeltDocResponse;
  return data.articles ?? [];
}
