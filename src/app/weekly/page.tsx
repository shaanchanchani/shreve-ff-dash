"use client";

import { useState } from "react";
import { usePrizeDashboard } from "@/hooks/use-prize-dashboard";
import { Module } from "@/components/ui/module";
import { Notice } from "@/components/ui/notice";
import { TopSeamBezier } from "@/components/common/lore-bits";
import {
  WeeklyLogTable,
  WeeklyWinnersRoll,
} from "@/components/dashboard/weekly-log";
import { ModuleSkeleton } from "@/components/dashboard/skeletons";
import { WEEKLY_PAYOUT } from "@/lib/prize-calculations";
import { scoredWeeks, weeklyWinCounts } from "@/lib/payout-model";
import { seasonRules } from "@/lib/standings";
import type { WeeklyWinner } from "@/types/prizes";
import { cn } from "@/lib/utils";

export default function WeeklyFieldReportPage() {
  const { prizeData, error, isLoadingPrize } = usePrizeDashboard();

  if (error) {
    return (
      <Notice kind="alert" title="No data for this season yet">
        {error}
      </Notice>
    );
  }

  if (isLoadingPrize || !prizeData) {
    return (
      <div className="grid gap-2.5 lg:grid-cols-12">
        <ModuleSkeleton title="Weekly log" rows={8} className="lg:col-span-7" />
        <ModuleSkeleton title="Wins by team" rows={6} className="lg:col-span-5" />
      </div>
    );
  }

  const winners = [...scoredWeeks(prizeData)].sort((a, b) => b.week - a.week);
  const counts = weeklyWinCounts(prizeData);
  const scheduled = seasonRules(prizeData).regularSeasonWeeks;
  const best = winners.reduce<WeeklyWinner | null>(
    (top, winner) => (!top || winner.score > top.score ? winner : top),
    null,
  );

  return (
    <div className="relative space-y-2.5">
      <TopSeamBezier />

      {/* Compact single-line summary bar (replaces multi-row masthead) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border border-ink bg-paper-0 px-2.5 py-1.5 font-mono text-[10px]">
        <span className="font-bold text-ink">
          WEEKLY HIGHS // ${WEEKLY_PAYOUT}/WK · {winners.length}/{scheduled} WKS
        </span>
        <span className="text-ink-2">
          <strong className="text-positive-ink">
            ${winners.length * WEEKLY_PAYOUT} PAID
          </strong>{" "}
          · {counts.length} WINNERS
          {best ? ` · BEST W${best.week} ${best.score.toFixed(1)}` : ""}
        </span>
      </div>

      <OutputCurve winners={winners} />

      <div className="grid items-start gap-2.5 lg:grid-cols-12">
        <Module
          title="Every week"
          qualifier="Tap row for quote"
          featured
          className="lg:col-span-7"
        >
          <WeeklyLogTable winners={winners} />
        </Module>

        <WeeklyWinnersRoll prizeData={prizeData} className="lg:col-span-5" />
      </div>
    </div>
  );
}

/** Interactive tappable bar chart highlighting each week's winner on tap. */
function OutputCurve({ winners }: { winners: WeeklyWinner[] }) {
  const ordered = [...winners].sort((a, b) => a.week - b.week);
  const maxScore = ordered.length
    ? Math.max(...ordered.map((w) => w.score))
    : 0;
  const defaultWeek =
    ordered.find((w) => w.score === maxScore)?.week ?? ordered.at(-1)?.week ?? 1;
  const [selectedWeek, setSelectedWeek] = useState<number>(defaultWeek);

  if (ordered.length === 0) return null;

  const scores = ordered.map((w) => w.score);
  const min = Math.min(...scores);
  const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  const floor = Math.max(0, min - 18);
  const active =
    ordered.find((w) => w.week === selectedWeek) ??
    ordered.find((w) => w.score === maxScore) ??
    ordered[0];

  return (
    <Module
      title="Score curve"
      qualifier={`Avg ${mean.toFixed(1)}`}
      status={
        active ? (
          <span className="num text-[10px] font-bold text-ink">
            W{active.week} · {active.teamName} · {active.score.toFixed(2)}
          </span>
        ) : undefined
      }
    >
      <div className="px-2.5 py-2.5">
        <div className="flex h-28 items-end gap-1 border-b border-ink sm:gap-1.5">
          {ordered.map((winner) => {
            const height =
              ((winner.score - floor) / Math.max(1, maxScore - floor)) * 100;
            const isMax = winner.score === maxScore;
            const isActive = winner.week === active.week;
            return (
              <button
                key={winner.week}
                type="button"
                onClick={() => setSelectedWeek(winner.week)}
                aria-label={`Week ${winner.week}: ${winner.teamName} ${winner.score.toFixed(2)}`}
                className="group flex h-full flex-1 cursor-pointer flex-col justify-end"
              >
                <span
                  className={cn(
                    "block w-full transition-colors",
                    isMax
                      ? "bg-obsidian"
                      : isActive
                        ? "bg-vec"
                        : "bg-paper-3 group-hover:bg-ink-3",
                  )}
                  style={{ height: `${Math.max(8, height)}%` }}
                />
              </button>
            );
          })}
        </div>
        <div className="mt-1 flex gap-1 sm:gap-1.5" aria-hidden="true">
          {ordered.map((winner) => (
            <span
              key={winner.week}
              className={cn(
                "num flex-1 text-center text-[9px]",
                winner.week === active.week
                  ? "font-bold text-ink"
                  : "text-ink-3",
              )}
            >
              {winner.week}
            </span>
          ))}
        </div>
      </div>
    </Module>
  );
}
