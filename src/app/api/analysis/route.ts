import { NextResponse } from "next/server";
import type { WorldEvent } from "@/data/worldEvents";
import {
  describeBriefReason,
  getInvestorBrief,
} from "@/lib/investorBriefService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isWorldEvent(value: unknown): value is WorldEvent {
  if (!value || typeof value !== "object") return false;

  const event = value as Partial<WorldEvent>;
  return (
    typeof event.id === "string" &&
    typeof event.title === "string" &&
    typeof event.summary === "string" &&
    typeof event.country === "string" &&
    typeof event.region === "string" &&
    typeof event.category === "string" &&
    typeof event.severity === "string" &&
    typeof event.source === "string" &&
    typeof event.timestamp === "string" &&
    Boolean(event.analysis)
  );
}

export async function POST(request: Request) {
  const body = (await request.json()) as { event?: unknown };

  if (!isWorldEvent(body.event)) {
    return NextResponse.json(
      {
        error: "Request body must include a valid WorldEvent.",
      },
      { status: 400 }
    );
  }

  const result = await getInvestorBrief(body.event);

  return NextResponse.json({
    brief: result.brief,
    meta: {
      source: result.source,
      generatedAt: result.generatedAt,
      reason: result.reason,
      reasonLabel: describeBriefReason(result.reason),
      error: result.error,
    },
  });
}
