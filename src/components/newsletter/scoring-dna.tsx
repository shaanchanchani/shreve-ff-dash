"use client";

import { useMemo, useState } from "react";
import { Module } from "@/components/ui/module";
import { Tag } from "@/components/ui/tag";
import type { NewsletterIssue } from "@/data/newsletter-2026-w14";
import { getTeamScoringSummary } from "@/lib/newsletter-model";
import { cn } from "@/lib/utils";

type SortMode = "seed" | "ceiling" | "floor" | "efficiency";

/**
 * Interactive Scoring DNA: 13-week heatmap strip (green above median, gold frame
 * for Weekly Highs, muted below median) + shared-scale Min/Avg/Max dumbbell +
 * Lineup Efficiency (PF / MaxPF), with tap-to-inspect 13-week score drawer.
 */
export function ScoringDna({
  issue,
  selectedRosterId,
  onSelectRoster,
}: {
  issue: NewsletterIssue;
  selectedRosterId: number;
  onSelectRoster: (rosterId: number) => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const [sortBy, setSortBy] = useState<SortMode>("seed");

  const highSet = useMemo(
    () => new Set(issue.weeklyHighs.map((wh) => `${wh.week}-${wh.rosterId}`)),
    [issue.weeklyHighs],
  );

  const enriched = useMemo(() => {
    const base = issue.teams.map((team) => ({
      team,
      summary: getTeamScoringSummary(team),
    }));
    const list = showAll ? base : base.slice(0, 8);
    return [...list].sort((a, b) => {
      if (sortBy === "ceiling") return b.summary.max - a.summary.max;
      if (sortBy === "floor") return b.summary.min - a.summary.min;
      if (sortBy === "efficiency")
        return b.summary.efficiencyPct - a.summary.efficiencyPct;
      return a.team.seed - b.team.seed;
    });
  }, [issue.teams, showAll, sortBy]);

  const active =
    enriched.find((e) => e.team.rosterId === selectedRosterId) ??
    (() => {
      const t =
        issue.teams.find((x) => x.rosterId === selectedRosterId) ??
        issue.teams[0];
      return { team: t, summary: getTeamScoringSummary(t) };
    })();

  // Shared Min-Max range scale across all 14 teams (30..185)
  const scaleMin = 30;
  const scaleMax = 185;
  const pctPos = (score: number) =>
    Math.max(0, Math.min(100, ((score - scaleMin) / (scaleMax - scaleMin)) * 100));

  return (
    <Module
      title="Weekly Scoring DNA & Ceiling"
      qualifier="Weeks 1–13 Heatmap & Range"
      status={<Tag variant="settled">Eff % + Volatility</Tag>}
      note="Tap any team row to view all 13 weekly scores vs. the league median. Gold-framed tiles mark $10 Weekly High wins; Eff% = Points For / Max Possible Points For."
    >
      <div className="space-y-3 p-3">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "seed", label: "By Seed" },
                { id: "ceiling", label: "Ceiling" },
                { id: "floor", label: "Floor" },
                { id: "efficiency", label: "Eff %" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortBy(opt.id)}
                className={cn(
                  "min-h-[34px] border px-2.5 py-1 text-xs",
                  sortBy === opt.id
                    ? "border-ink bg-ink text-paper"
                    : "border-rule bg-paper text-ink-2 hover:border-ink",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="min-h-[34px] border border-rule bg-paper-2 px-2.5 py-1 text-xs font-medium text-ink hover:border-ink"
          >
            {showAll ? "Show Top 8" : "Show All 14"}
          </button>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.6875rem] text-ink-2">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 bg-positive" />
            Beat Median
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 border border-rule bg-paper-2" />
            Missed Median
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 border-2 border-gold bg-positive" />
            $10 Weekly High
          </span>
        </div>

        {/* Team Rows */}
        <div className="divide-y divide-rule-2 border border-rule">
          {enriched.map(({ team, summary }) => {
            const isSelected = team.rosterId === active.team.rosterId;
            const leftPct = pctPos(summary.min);
            const rightPct = pctPos(summary.max);
            const avgPct = pctPos(summary.avg);

            return (
              <button
                key={team.rosterId}
                type="button"
                onClick={() => onSelectRoster(team.rosterId)}
                className={cn(
                  "w-full px-3 py-2 text-left transition-colors",
                  isSelected
                    ? "bg-paper-2"
                    : "bg-paper hover:bg-paper-2/60",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="num w-5 text-xs text-ink-3">
                      #{team.seed}
                    </span>
                    <span className="truncate text-xs font-semibold text-ink">
                      {team.teamName}
                    </span>
                  </div>

                  <div className="num flex items-center gap-2.5 text-[0.6875rem] text-ink-2">
                    <span>
                      {summary.min.toFixed(0)}–
                      <strong className="text-ink">
                        {summary.avg.toFixed(1)}
                      </strong>
                      –{summary.max.toFixed(0)}
                    </span>
                    <span className="border border-rule px-1.5 py-0.5 text-ink">
                      {summary.efficiencyPct.toFixed(1)}% Eff
                    </span>
                  </div>
                </div>

                {/* 13-week heatstrip + Range Dumbbell */}
                <div className="mt-1.5 grid items-center gap-3 sm:grid-cols-12">
                  {/* 13 tiles */}
                  <div className="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-1 sm:col-span-7">
                    {team.weeklyScores.map((score, wIdx) => {
                      const wk = wIdx + 1;
                      const beatMed = score > (issue.weeklyMedians[wIdx] ?? 0);
                      const isHigh = highSet.has(`${wk}-${team.rosterId}`);
                      return (
                        <span
                          key={wk}
                          title={`W${wk}: ${score.toFixed(2)}`}
                          className={cn(
                            "h-3.5 border",
                            isHigh
                              ? "border-2 border-gold bg-positive"
                              : beatMed
                                ? "border-positive-ink/40 bg-positive/75"
                                : "border-rule bg-paper-2",
                          )}
                        />
                      );
                    })}
                  </div>

                  {/* Shared-scale Min-Avg-Max Dumbbell */}
                  <div className="relative h-4 sm:col-span-5">
                    <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-rule-2" />
                    <div
                      className="absolute top-1/2 h-1 -translate-y-1/2 bg-ink-3/60"
                      style={{
                        left: `${leftPct}%`,
                        width: `${Math.max(1.5, rightPct - leftPct)}%`,
                      }}
                    />
                    <span
                      className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink bg-paper"
                      style={{ left: `${leftPct}%` }}
                    />
                    <span
                      className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal"
                      style={{ left: `${avgPct}%` }}
                    />
                    <span
                      className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink"
                      style={{ left: `${rightPct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Team 13-Week Breakdown Drawer */}
        <div className="border border-ink bg-paper-2 p-3">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-xs font-semibold text-ink">
              #{active.team.seed} {active.team.teamName} — Week-by-Week Log
            </p>
            <p className="num text-[0.75rem] text-ink-2">
              Avg {active.summary.avg.toFixed(2)} · σ{" "}
              {active.summary.stdev.toFixed(1)} · MaxPF{" "}
              {active.team.maxPf.toFixed(1)} ({active.summary.efficiencyPct}%)
            </p>
          </div>
          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
            {active.team.weeklyScores.map((score, wIdx) => {
              const wk = wIdx + 1;
              const med = issue.weeklyMedians[wIdx] ?? 0;
              const beatMed = score > med;
              const h2h = active.team.weeklyH2H[wIdx];
              const isHigh = highSet.has(`${wk}-${active.team.rosterId}`);
              return (
                <div
                  key={wk}
                  className={cn(
                    "border px-2 py-1",
                    isHigh
                      ? "border-2 border-gold bg-paper"
                      : beatMed
                        ? "border-positive-ink/40 bg-paper"
                        : "border-rule bg-paper/60",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="meta text-ink-3">W{wk}</span>
                    <span className="meta text-[0.55rem] text-ink-2">
                      {h2h}/{beatMed ? "W" : "L"}
                    </span>
                  </div>
                  <p
                    className={cn(
                      "num text-xs font-bold",
                      beatMed ? "text-positive-ink" : "text-ink-2",
                    )}
                  >
                    {score.toFixed(1)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Module>
  );
}
