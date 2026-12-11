"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import type { PrizeData, LongestTDs } from "@/types/prizes";
import { getLongestCards } from "@/lib/prize-calculations";
import { applyReport, type SeasonReport } from "@/lib/season-report";
import { CURRENT_SEASON } from "@/lib/season";

export const usePrizeDashboard = ({
  includeLongest = false,
  includeScores = false,
}: { includeLongest?: boolean; includeScores?: boolean } = {}) => {
  const snapshot = useQuery(api.dashboard.current, {
    seasonYear: CURRENT_SEASON,
  });
  const longestSnapshot = useQuery(
    api.dashboard.longestTouchdowns,
    includeLongest ? { seasonYear: CURRENT_SEASON } : "skip",
  );
  const raw = (snapshot?.data as PrizeData | undefined) ?? null;
  const [report, setReport] = useState<SeasonReport | null>();
  const enabled = includeLongest || includeScores;

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const update = async () => {
      try {
        const response = await fetch("/api/season-report", {
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(12000),
          ]),
        });
        if (!response.ok) throw new Error("Report unavailable");
        const next = await response.json();
        if (!controller.signal.aborted)
          setReport(next?.season === CURRENT_SEASON ? next : null);
      } catch {
        if (!controller.signal.aborted)
          setReport((previous) => previous ?? null);
      }
    };
    void update();
    const timer = window.setInterval(update, 30 * 60 * 1000);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [enabled, raw?.completedWeeks]);

  const supplement = useMemo(
    () => (raw && report ? applyReport(raw, report) : null),
    [raw, report],
  );
  const longest = (longestSnapshot?.data as LongestTDs | undefined) ?? null;
  const source = longest ?? supplement?.touchdowns ?? null;
  const longestCards = useMemo(() => getLongestCards(source), [source]);
  return {
    prizeData: supplement?.data ?? raw,
    longestCards,
    error: snapshot === null ? "This season has not been built yet." : null,
    isLoadingPrize: snapshot === undefined,
    isLoadingLongest:
      includeLongest &&
      (longestSnapshot === undefined || (!longest && report === undefined)),
    through: !longest && supplement ? report?.through : undefined,
    canSettleLongest: Boolean(
      longest ||
      (supplement && report && report.through >= report.regularWeeks + 3),
    ),
    generatedAt: snapshot?.generatedAt ?? null,
    seasonYear: CURRENT_SEASON,
  };
};
