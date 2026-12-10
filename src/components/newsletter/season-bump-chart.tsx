"use client";

import { useMemo, useState } from "react";
import { Module } from "@/components/ui/module";
import { Tag } from "@/components/ui/tag";
import type { NewsletterTeam } from "@/data/newsletter-2026-w14";
import { cn } from "@/lib/utils";

type CohortFilter = "top8" | "bubble" | "top4" | "all";

const FILTER_OPTIONS: Array<{ id: CohortFilter; label: string }> = [
  { id: "top8", label: "Top 8" },
  { id: "bubble", label: "Bubble #5–#8" },
  { id: "top4", label: "Top 4" },
  { id: "all", label: "All 14" },
];

const PALETTE = [
  "#087a9d",
  "#1c6f4a",
  "#a5322f",
  "#7a5a11",
  "#5a4b81",
  "#b85426",
  "#2f638d",
  "#4c4a43",
];

/**
 * Mobile-optimized 13-week Bump Chart showing weekly rank trajectories (W1 -> W13)
 * with tap-to-highlight team lines and inline season arc callout.
 */
export function SeasonBumpChart({
  teams,
  selectedRosterId,
  onSelectRoster,
}: {
  teams: NewsletterTeam[];
  selectedRosterId: number;
  onSelectRoster: (rosterId: number) => void;
}) {
  const [filter, setFilter] = useState<CohortFilter>("top8");

  const visibleTeams = useMemo(() => {
    switch (filter) {
      case "top4":
        return teams.slice(0, 4);
      case "bubble":
        return teams.slice(4, 8);
      case "top8":
        return teams.slice(0, 8);
      default:
        return teams;
    }
  }, [teams, filter]);

  const highlighted =
    teams.find((t) => t.rosterId === selectedRosterId) ?? teams[0];

  const W = 380;
  const H = 266;
  const pad = { l: 24, r: 78, t: 16, b: 22 };
  const xWeek = (wIdx: number) =>
    pad.l + (wIdx / 12) * (W - pad.l - pad.r);
  const yRank = (rank: number) =>
    pad.t + ((rank - 1) / 13) * (H - pad.t - pad.b);

  const visibleSet = new Set(visibleTeams.map((t) => t.rosterId));
  const chartTeams = visibleSet.has(highlighted.rosterId)
    ? visibleTeams
    : [...visibleTeams, highlighted];

  // Draw highlighted team last so it sits on top
  const orderedForDraw = [
    ...chartTeams.filter((t) => t.rosterId !== highlighted.rosterId),
    highlighted,
  ];

  // Avoid label collision at W13 if filter skips ranks
  const rightLabelY = new Map<number, number>();
  [...chartTeams]
    .sort((a, b) => a.seed - b.seed)
    .forEach((team) => {
      const ideal = yRank(team.weeklyRanks[12] ?? team.seed);
      rightLabelY.set(team.rosterId, ideal);
    });

  return (
    <Module
      title="13-Week Standings Rollercoaster"
      qualifier="Ranks W1 → W13"
      status={<Tag variant="open">Tap Any Line</Tag>}
      note="Zach started 0–2 (#13) in Week 1 before 16 straight wins put him at #1 from Week 7 on. Oscar climbed from #11 in W6 to #3 in W12 before Week 13’s 0.06-pt drop."
    >
      <div className="space-y-3 p-3">
        {/* Filter pills */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={cn(
                  "min-h-[34px] border px-2.5 py-1 text-xs transition-colors",
                  filter === opt.id
                    ? "border-ink bg-ink text-paper"
                    : "border-rule bg-paper text-ink-2 hover:border-ink hover:text-ink",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <span className="meta text-ink-3">Highlighted: {highlighted.shortName}</span>
        </div>

        {/* SVG Bump Chart */}
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full select-none overflow-visible"
          role="img"
          aria-label="13-week standings rank trajectories"
        >
          {/* Bye & Playoff zone shading */}
          <rect
            x={pad.l}
            y={pad.t - 4}
            width={W - pad.l - pad.r}
            height={yRank(2.5) - (pad.t - 4)}
            fill="var(--color-signal)"
            fillOpacity={0.05}
          />
          <rect
            x={pad.l}
            y={yRank(2.5)}
            width={W - pad.l - pad.r}
            height={yRank(6.5) - yRank(2.5)}
            fill="var(--color-positive)"
            fillOpacity={0.04}
          />

          {/* Horizontal rank guide ticks */}
          {[1, 2, 4, 6, 8, 10, 12, 14].map((rk) => (
            <g key={rk}>
              <line
                x1={pad.l}
                y1={yRank(rk)}
                x2={W - pad.r}
                y2={yRank(rk)}
                stroke="var(--color-rule-2)"
                strokeWidth={0.8}
              />
              <text
                x={pad.l - 5}
                y={yRank(rk) + 3}
                textAnchor="end"
                fontSize={8.5}
                fill="var(--color-ink-3)"
                className="num"
              >
                {rk}
              </text>
            </g>
          ))}

          {/* #2 Bye & #6 Playoff Cutlines */}
          <line
            x1={pad.l}
            y1={yRank(2.5)}
            x2={W - pad.r}
            y2={yRank(2.5)}
            stroke="var(--color-signal-ink)"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          <line
            x1={pad.l}
            y1={yRank(6.5)}
            x2={W - pad.r}
            y2={yRank(6.5)}
            stroke="var(--color-danger-ink)"
            strokeWidth={1.2}
            strokeDasharray="4 3"
          />
          <text
            x={pad.l + 4}
            y={yRank(6.5) - 3}
            fontSize={8}
            fontWeight={700}
            fill="var(--color-danger-ink)"
          >
            CUTLINE (#6)
          </text>

          {/* Week labels */}
          {[1, 3, 5, 7, 9, 11, 13].map((wk) => (
            <text
              key={wk}
              x={xWeek(wk - 1)}
              y={H - 4}
              textAnchor="middle"
              fontSize={8.5}
              fill="var(--color-ink-3)"
              className="num"
            >
              W{wk}
            </text>
          ))}

          {/* Team Paths */}
          {orderedForDraw.map((team) => {
            const isSelected = team.rosterId === highlighted.rosterId;
            const color = isSelected
              ? "var(--color-signal)"
              : PALETTE[(team.seed - 1) % PALETTE.length];
            const points = team.weeklyRanks
              .map((rk, i) => `${xWeek(i).toFixed(1)},${yRank(rk).toFixed(1)}`)
              .join(" ");
            const lastY = rightLabelY.get(team.rosterId) ?? yRank(team.seed);

            return (
              <g
                key={team.rosterId}
                onClick={() => onSelectRoster(team.rosterId)}
                className="cursor-pointer"
              >
                {/* Wide transparent hit path for touch */}
                <polyline
                  points={points}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={14}
                />
                <polyline
                  points={points}
                  fill="none"
                  stroke={color}
                  strokeWidth={isSelected ? 3 : 1.5}
                  strokeOpacity={isSelected ? 1 : 0.45}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {isSelected &&
                  team.weeklyRanks.map((rk, i) => (
                    <circle
                      key={i}
                      cx={xWeek(i)}
                      cy={yRank(rk)}
                      r={2.8}
                      fill="var(--color-signal)"
                      stroke="var(--color-paper)"
                      strokeWidth={1}
                    />
                  ))}
                <text
                  x={W - pad.r + 6}
                  y={lastY + 3}
                  fontSize={isSelected ? 9.5 : 8.5}
                  fontWeight={isSelected ? 700 : 400}
                  fill={isSelected ? "var(--color-signal-ink)" : "var(--color-ink-2)"}
                >
                  #{team.seed} {team.shortName}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Scrollable Team Selector Strip */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scroll-rail">
          {chartTeams.map((team) => {
            const isSelected = team.rosterId === highlighted.rosterId;
            return (
              <button
                key={team.rosterId}
                type="button"
                onClick={() => onSelectRoster(team.rosterId)}
                className={cn(
                  "min-h-[36px] shrink-0 border px-2 py-1 text-xs",
                  isSelected
                    ? "border-signal-ink bg-signal text-paper font-medium"
                    : "border-rule bg-paper text-ink-2 hover:border-ink",
                )}
              >
                #{team.seed} {team.shortName}
              </button>
            );
          })}
        </div>

        {/* Highlighted Season Arc Card */}
        <div className="flex flex-wrap items-center justify-between gap-2 border border-ink bg-paper-2 px-3 py-2 text-xs">
          <div>
            <p className="font-semibold text-ink">
              #{highlighted.seed} {highlighted.teamName}{" "}
              <span className="font-normal text-ink-3">
                ({highlighted.ownerName})
              </span>
            </p>
            <p className="text-ink-2">{highlighted.arcNote}</p>
          </div>
          <span className="num text-[0.75rem] text-ink-2">
            Peak #{Math.min(...highlighted.weeklyRanks)} · Low #
            {Math.max(...highlighted.weeklyRanks)}
          </span>
        </div>
      </div>
    </Module>
  );
}
