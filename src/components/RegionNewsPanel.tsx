"use client";

import type { WorldEvent } from "@/data/worldEvents";
import { resolveEventGraphic } from "@/lib/eventGraphics";
import type { RegionDefinition } from "@/data/regions";

interface RegionNewsPanelProps {
  region: RegionDefinition | null;
  events: WorldEvent[];
  selectedEventId: string | null;
  onSelectEvent: (event: WorldEvent) => void;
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

export default function RegionNewsPanel({
  region,
  events,
  selectedEventId,
  onSelectEvent,
  onClose,
}: RegionNewsPanelProps) {
  const isOpen = Boolean(region);

  return (
    <aside
      className={`absolute inset-y-0 left-0 z-30 flex w-full max-w-md transform flex-col border-r border-white/10 bg-[#070a12]/95 shadow-2xl shadow-black/60 backdrop-blur-xl transition-transform duration-300 ease-out sm:top-14 sm:h-[calc(100%-3.5rem)] sm:w-[380px] ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
      aria-hidden={!isOpen}
    >
      {region && (
        <>
          <div
            className="h-1 w-full"
            style={{ backgroundColor: region.color }}
          />

          <div className="flex items-start justify-between gap-4 border-b border-white/10 p-5">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-zinc-500 uppercase">
                Region
              </p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-white">
                {region.id}
              </h2>
              <p className="mt-2 text-xs text-zinc-500">
                {events.length} {events.length === 1 ? "event" : "events"} in
                view
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/10 px-2.5 py-1 text-sm text-zinc-400 transition hover:border-white/30 hover:text-white"
              aria-label="Close region news"
            >
              Close
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {events.length === 0 ? (
              <p className="px-1 py-8 text-center text-sm text-zinc-500">
                No events currently mapped in this region.
              </p>
            ) : (
              <ul className="space-y-2">
                {events.map((event) => {
                  const isActive = event.id === selectedEventId;
                  const graphic = resolveEventGraphic(event);

                  return (
                    <li key={event.id}>
                      <button
                        type="button"
                        onClick={() => onSelectEvent(event)}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
                          isActive
                            ? "border-white/25 bg-white/10"
                            : "border-white/5 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.06]"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={graphic.asset}
                          alt={graphic.label}
                          className="mt-0.5 h-9 w-9 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="mb-1 text-[10px] font-semibold tracking-[0.18em] text-zinc-400 uppercase">
                            {graphic.label} / {event.severity}
                          </p>
                          <p className="text-sm font-medium leading-5 text-zinc-100">
                            {event.title}
                          </p>
                          <p className="mt-1.5 text-[11px] text-zinc-500">
                            {event.country} / {formatTimestamp(event.timestamp)}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="border-t border-white/10 p-4">
            <p className="text-[11px] leading-5 text-zinc-500">
              Select an event to open its AI investor brief.
            </p>
          </div>
        </>
      )}
    </aside>
  );
}
