"use client";

import {
  categoryColors,
  categoryLabels,
  eventCategories,
  type EventCategory,
  type WorldEvent,
} from "@/data/worldEvents";

interface EventCategoryFilterProps {
  events: WorldEvent[];
  activeCategories: Set<EventCategory>;
  onToggleCategory: (category: EventCategory) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
}

export default function EventCategoryFilter({
  events,
  activeCategories,
  onToggleCategory,
  onSelectAll,
  onClearAll,
}: EventCategoryFilterProps) {
  const activeCount = activeCategories.size;
  const eventCounts = eventCategories.reduce<Record<EventCategory, number>>(
    (counts, category) => {
      counts[category] = events.filter(
        (event) => event.category === category
      ).length;
      return counts;
    },
    {
      conflict: 0,
      trade: 0,
      energy: 0,
      economics: 0,
      politics: 0,
      disaster: 0,
    }
  );

  return (
    <section className="absolute left-5 top-20 z-10 w-[calc(100%-2.5rem)] max-w-sm rounded-2xl border border-white/10 bg-black/50 p-4 shadow-2xl shadow-black/30 backdrop-blur-md sm:w-80">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xs font-semibold tracking-[0.22em] text-zinc-200 uppercase">
            Event Filters
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Showing {activeCount} of {eventCategories.length} categories
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onSelectAll}
            className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-zinc-400 transition hover:border-white/30 hover:text-white"
          >
            All
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-zinc-400 transition hover:border-white/30 hover:text-white"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {eventCategories.map((category) => {
          const isActive = activeCategories.has(category);

          return (
            <button
              key={category}
              type="button"
              onClick={() => onToggleCategory(category)}
              className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left transition ${
                isActive
                  ? "border-white/20 bg-white/10 text-white"
                  : "border-white/5 bg-white/[0.03] text-zinc-500 hover:border-white/15 hover:text-zinc-300"
              }`}
              aria-pressed={isActive}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                    isActive ? "" : "opacity-40"
                  }`}
                  style={{ backgroundColor: categoryColors[category] }}
                />
                <span className="truncate text-xs font-medium">
                  {categoryLabels[category]}
                </span>
              </span>
              <span className="text-[11px] text-zinc-500">
                {eventCounts[category]}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
