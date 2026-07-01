import { NextResponse } from "next/server";
import { getWorldEvents } from "@/lib/eventsService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const forceRefresh =
    new URL(request.url).searchParams.get("refresh") === "1";

  const result = await getWorldEvents({ forceRefresh });

  if (result.source === "mock") {
    console.warn(
      `[api/events] Serving mock data. ${result.error ?? "Live feed unavailable."}`
    );
  } else if (result.source === "stale") {
    console.warn(
      `[api/events] Serving cached (stale) live data. ${result.error ?? ""}`.trim()
    );
  }

  return NextResponse.json({
    events: result.events,
    meta: {
      source: result.source,
      fetchedAt: result.fetchedAt,
      rawArticleCount: result.rawArticleCount,
      eventCount: result.events.length,
      geocoding: result.geocoding,
      error: result.error,
    },
  });
}
