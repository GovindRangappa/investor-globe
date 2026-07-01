"use client";

import {
  categoryColors,
  categoryLabels,
  type WorldEvent,
} from "@/data/worldEvents";
import { resolveEventGraphic } from "@/lib/eventGraphics";
import { useInvestorBrief } from "@/hooks/useInvestorBrief";

interface EventDetailsPanelProps {
  event: WorldEvent | null;
  onClose: () => void;
}

function formatTimestamp(timestamp: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-white/10 pt-5">
      <h3 className="mb-3 text-[11px] font-semibold tracking-[0.22em] text-zinc-500 uppercase">
        {title}
      </h3>
      {children}
    </section>
  );
}

function PillList({
  items,
  tone = "neutral",
}: {
  items: string[];
  tone?: "neutral" | "positive" | "negative";
}) {
  const toneClass =
    tone === "positive"
      ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-200"
      : tone === "negative"
        ? "border-red-400/20 bg-red-400/10 text-red-200"
        : "border-white/10 bg-white/5 text-zinc-200";

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item}
          className={`rounded-full border px-2.5 py-1 text-xs ${toneClass}`}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

export default function EventDetailsPanel({
  event,
  onClose,
}: EventDetailsPanelProps) {
  const isOpen = Boolean(event);
  const graphic = event ? resolveEventGraphic(event) : null;
  const { brief, status, source, error, reasonLabel } = useInvestorBrief(event);
  const displaySummary = brief?.summary ?? event?.summary;
  const displayAnalysis = brief?.analysis ?? event?.analysis;

  const briefLabel =
    status === "loading"
      ? "Generating AI brief..."
      : source === "gemini"
        ? "Gemini AI brief"
        : source === "cache"
          ? "Cached AI brief"
          : "Template brief";

  const briefTone =
    source === "gemini" || source === "cache"
      ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-200"
      : status === "loading"
        ? "border-amber-400/20 bg-amber-400/10 text-amber-200"
        : "border-white/10 bg-white/5 text-zinc-400";

  return (
    <aside
      className={`absolute inset-y-0 right-0 z-20 flex w-full max-w-md transform flex-col border-l border-white/10 bg-[#070a12]/90 shadow-2xl shadow-black/60 backdrop-blur-xl transition-transform duration-300 ease-out sm:top-14 sm:h-[calc(100%-3.5rem)] sm:w-[420px] ${
        isOpen ? "translate-x-0" : "translate-x-full"
      }`}
      aria-hidden={!isOpen}
    >
      {event && (
        <>
          <div
            className="h-1 w-full"
            style={{ backgroundColor: categoryColors[event.category] }}
          />

          <div className="flex items-start justify-between gap-4 border-b border-white/10 p-5">
            <div className="flex gap-3">
              {graphic && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={graphic.asset}
                  alt={graphic.label}
                  className="mt-0.5 h-12 w-12 shrink-0"
                />
              )}
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-semibold tracking-[0.2em] text-zinc-400 uppercase">
                    {graphic?.label ?? categoryLabels[event.category]} /{" "}
                    {event.severity}
                  </span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-white">
                  {event.title}
                </h2>
                <p className="mt-2 text-xs text-zinc-500">
                  {event.country} / {event.region} /{" "}
                  {formatTimestamp(event.timestamp)}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-1 text-[11px] ${briefTone}`}
                  >
                    {briefLabel}
                  </span>
                  {source === "fallback" && reasonLabel && (
                    <span
                      className="text-[11px] text-amber-300/80"
                      title={error ?? undefined}
                    >
                      {reasonLabel}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/10 px-2.5 py-1 text-sm text-zinc-400 transition hover:border-white/30 hover:text-white"
              aria-label="Close event details"
            >
              Close
            </button>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto p-5">
            <DetailSection title="Event">
              <p className="text-sm leading-6 text-zinc-200">
                {displaySummary}
              </p>
            </DetailSection>

            <DetailSection title="Investor Impact">
              <p className="text-sm leading-6 text-zinc-300">
                {displayAnalysis?.whyInvestorsCare}
              </p>
            </DetailSection>

            <DetailSection title="Affected Areas">
              <div className="space-y-4">
                <div>
                  <p className="mb-2 text-xs font-medium text-zinc-500">
                    Commodities
                  </p>
                  <PillList items={displayAnalysis?.affectedCommodities ?? []} />
                </div>
                <div>
                  <p className="mb-2 text-xs font-medium text-zinc-500">
                    Sectors
                  </p>
                  <PillList items={displayAnalysis?.affectedSectors ?? []} />
                </div>
                <div>
                  <p className="mb-2 text-xs font-medium text-zinc-500">
                    Example ETFs / Assets
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="mb-2 text-[11px] font-medium text-emerald-300">
                        Potential beneficiaries
                      </p>
                      <PillList
                        items={displayAnalysis?.bullishAssets ?? []}
                        tone="positive"
                      />
                    </div>
                    <div>
                      <p className="mb-2 text-[11px] font-medium text-red-300">
                        Potential pressure
                      </p>
                      <PillList
                        items={displayAnalysis?.bearishAssets ?? []}
                        tone="negative"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </DetailSection>

            <DetailSection title="Time Horizon">
              <PillList items={displayAnalysis?.timeHorizon ?? []} />
            </DetailSection>
          </div>

          <div className="border-t border-white/10 p-5">
            <p className="text-xs leading-5 text-zinc-500">
              Educational market context only. Not financial advice.
            </p>
            <p className="mt-2 text-[11px] text-zinc-600">
              Source: {event.source}
            </p>
          </div>
        </>
      )}
    </aside>
  );
}
