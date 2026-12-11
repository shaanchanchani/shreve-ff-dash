"use client";

import { useState } from "react";
import { usePrizeDashboard } from "@/hooks/use-prize-dashboard";
import { Module } from "@/components/ui/module";
import { Notice } from "@/components/ui/notice";
import {
  WeeklyLogTable,
  WeeklyWinnersRoll,
} from "@/components/dashboard/weekly-log";
import { ModuleSkeleton } from "@/components/dashboard/skeletons";
import { WEEKLY_PAYOUT } from "@/lib/prize-calculations";
import { scoredWeeks } from "@/lib/payout-model";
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
        <ModuleSkeleton
          title="Wins by team"
          rows={6}
          className="lg:col-span-5"
        />
      </div>
    );
  }

  const winners = [...scoredWeeks(prizeData)].sort((a, b) => b.week - a.week);
  return (
    <div className="relative space-y-2.5">
      <OutputCurve winners={winners} />

      <div className="grid items-start gap-2.5 lg:grid-cols-12">
        <Module
          title="Weekly winners"
          status={
            <span className="num text-xs font-bold">${WEEKLY_PAYOUT} each</span>
          }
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
    ordered.find((w) => w.score === maxScore)?.week ??
    ordered.at(-1)?.week ??
    1;
  const [selectedWeek, setSelectedWeek] = useState<number>(defaultWeek);

  if (ordered.length === 0) return null;

  const scores = ordered.map((w) => w.score);
  const min = Math.min(...scores);
  const floor = Math.max(0, min - 18);
  const active =
    ordered.find((w) => w.week === selectedWeek) ??
    ordered.find((w) => w.score === maxScore) ??
    ordered[0];

  return (
    <section className="pcb-obsidian border border-white/20 px-3 py-3">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-1">
        <h2 className="font-bold">
          W{active.week} · {active.teamName}
        </h2>
        <span className="num text-2xl font-bold tracking-tight text-butter">
          {active.score.toFixed(2)}
        </span>
      </div>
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
              aria-pressed={isActive}
              aria-label={`Week ${winner.week}: ${winner.teamName} ${winner.score.toFixed(2)}`}
              className="group flex h-full flex-1 cursor-pointer flex-col justify-end"
            >
              <span
                className={cn(
                  "block w-full transition-colors",
                  isActive
                    ? "bg-butter"
                    : isMax
                      ? "bg-white"
                      : "bg-iris group-hover:bg-white",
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
                ? "font-bold text-butter"
                : "text-paper",
            )}
          >
            {winner.week}
          </span>
        ))}
      </div>
    </section>
  );
}
