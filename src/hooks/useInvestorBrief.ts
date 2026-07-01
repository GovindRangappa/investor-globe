"use client";

import { useEffect, useState } from "react";
import type { InvestorAnalysis, WorldEvent } from "@/data/worldEvents";

export type InvestorBriefSource = "gemini" | "cache" | "fallback";
export type InvestorBriefStatus = "idle" | "loading" | "ready" | "error";

export interface InvestorBrief {
  summary: string;
  analysis: InvestorAnalysis;
}

interface AnalysisApiResponse {
  brief?: InvestorBrief;
  meta?: {
    source?: InvestorBriefSource;
    generatedAt?: string;
    reason?: string;
    reasonLabel?: string;
    error?: string;
  };
  error?: string;
}

export function useInvestorBrief(event: WorldEvent | null) {
  const [brief, setBrief] = useState<InvestorBrief | null>(null);
  const [status, setStatus] = useState<InvestorBriefStatus>("idle");
  const [source, setSource] = useState<InvestorBriefSource | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reasonLabel, setReasonLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!event) {
      setBrief(null);
      setStatus("idle");
      setSource(null);
      setError(null);
      setReasonLabel(null);
      return;
    }

    const currentEvent = event;
    const controller = new AbortController();

    async function loadBrief() {
      setStatus("loading");
      setSource(null);
      setError(null);
      setReasonLabel(null);

      try {
        const response = await fetch("/api/analysis", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ event: currentEvent }),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Analysis API returned ${response.status}`);
        }

        const payload = (await response.json()) as AnalysisApiResponse;
        if (!payload.brief) {
          throw new Error(payload.error ?? "Analysis response was empty.");
        }

        setBrief(payload.brief);
        setSource(payload.meta?.source ?? "fallback");
        setError(payload.meta?.error ?? null);
        setReasonLabel(payload.meta?.reasonLabel ?? null);
        setStatus("ready");
      } catch (err) {
        if (controller.signal.aborted) return;

        setBrief({
          summary: currentEvent.summary,
          analysis: currentEvent.analysis,
        });
        setSource("fallback");
        setError(
          err instanceof Error ? err.message : "Failed to load investor brief."
        );
        setReasonLabel("Could not reach analysis service");
        setStatus("error");
      }
    }

    void loadBrief();

    return () => controller.abort();
  }, [event]);

  return {
    brief,
    status,
    source,
    error,
    reasonLabel,
  };
}
