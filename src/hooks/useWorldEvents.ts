"use client";

import { useCallback, useEffect, useState } from "react";
import { worldEvents, type WorldEvent } from "@/data/worldEvents";

export type EventsSource = "live" | "cache" | "stale" | "mock";

export interface GeocodingMeta {
  fetched: number;
  mapped: number;
  dropped: number;
  byConfidence: {
    high: number;
    medium: number;
    low: number;
  };
  topUnmapped: string[];
}

interface EventsApiResponse {
  events?: WorldEvent[];
  meta?: {
    source?: EventsSource;
    fetchedAt?: string;
    rawArticleCount?: number;
    eventCount?: number;
    geocoding?: GeocodingMeta;
    error?: string;
  };
}

export type WorldEventsStatus = "loading" | EventsSource | "error";

export function useWorldEvents() {
  const [events, setEvents] = useState<WorldEvent[]>(worldEvents);
  const [status, setStatus] = useState<WorldEventsStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [geocoding, setGeocoding] = useState<GeocodingMeta | null>(null);

  const loadEvents = useCallback(async (forceRefresh = false) => {
    setStatus("loading");
    setError(null);

    try {
      const response = await fetch(
        `/api/events${forceRefresh ? "?refresh=1" : ""}`,
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw new Error(`Events API returned ${response.status}`);
      }

      const payload = (await response.json()) as EventsApiResponse;
      const nextEvents = payload.events ?? [];
      const source = payload.meta?.source ?? "mock";

      setEvents(nextEvents.length > 0 ? nextEvents : worldEvents);
      setStatus(source);
      setError(payload.meta?.error ?? null);
      setGeocoding(payload.meta?.geocoding ?? null);
      setLastUpdated(payload.meta?.fetchedAt ?? new Date().toISOString());
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to load live events.";

      setEvents(worldEvents);
      setStatus("error");
      setError(message);
      setGeocoding(null);
      setLastUpdated(new Date().toISOString());
    }
  }, []);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  return {
    events,
    status,
    error,
    lastUpdated,
    geocoding,
    refresh: () => loadEvents(true),
  };
}
