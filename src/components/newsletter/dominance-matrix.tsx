"use client";

import { useState } from "react";
import { Module } from "@/components/ui/module";
import { Tag } from "@/components/ui/tag";
import { EntryMark } from "@/components/common/entry-mark";
import type { NewsletterTeam } from "@/data/newsletter-2026-w14";
import { cn } from "@/lib/utils";

type MatrixLens = "wins" | "luck";

const WINS_LABEL_POS: Record<
  number,
  { dx: number; dy: number; anchor: "start" | "middle" | "end" }
> = {
  9: { dx: 7, dy: 3, anchor: "start" }, // Zach
  10: { dx: -6, dy: -6, anchor: "end" }, // Rohan
  1: { dx: 6, dy: -7, anchor: "start" }, // Shaan
  14: { dx: 7, dy: 3, anchor: "start" }, // Mike
  3: { dx: -7, dy: 4, anchor: "end" }, // Ben
  8: { dx: -4, dy: 13, anchor: "end" }, // Oscar
  11: { dx: -7, dy: 3, anchor: "end" }, // Joey
  6: { dx: 7, dy: 10, anchor: "start" }, // Aidan
  13: { dx: 7, dy: 3, anchor: "start" }, // Ashwin
  4: { dx: 7, dy: -5, anchor: "start" }, // Charles
  12: { dx: 7, dy: -5, anchor: "start" }, // Conner
  5: { dx: 7, dy: 10, anchor: "start" }, // Trevor
  2: { dx: 7, dy: 10, anchor: "start" }, // Joon
  7: { dx: 7, dy: 3, anchor: "start" }, // Joe
};

const LUCK_LABEL_POS: Record<
  number,
  { dx: number; dy: number; anchor: "start" | "middle" | "end" }
> = {
  13: { dx: 7, dy: -4, anchor: "start" }, // Ashwin
  1: { dx: -6, dy: -7, anchor: "end" }, // Shaan
  8: { dx: -5, dy: 12, anchor: "end" }, // Oscar
  4: { dx: 7, dy: 3, anchor: "start" }, // Charles
  3: { dx: 0, dy: -8, anchor: "middle" }, // Ben
  6: { dx: -7, dy: 10, anchor: "end" }, // Aidan
  10: { dx: 7, dy: -5, anchor: "start" }, // Rohan
  5: { dx: 7, dy: -4, anchor: "start" }, // Trevor
  7: { dx: 7, dy: 3, anchor: "start" }, // Joe
  14: { dx: 7, dy: 10, anchor: "start" }, // Mike
  11: { dx: 7, dy: -4, anchor: "start" }, // Joey
  9: { dx: 7, dy: 11, anchor: "start" }, // Zach
  2: { dx: -6, dy: 3, anchor: "end" }, // Joon
  12: { dx: 7, dy: 3, anchor: "start" }, // Conner
};

/**
 * Dual-lens mobile scatter matrix:
 * 1) Total Wins vs Points For (dominance & efficiency)
 * 2) Points Against vs Points For (schedule luck & Unlucky Award watch)
 */
export function DominanceMatrix({
  teams,
  selectedRosterId,
  onSelectRoster,
}: {
  teams: NewsletterTeam[];
  selectedRosterId: number;
  onSelectRoster: (rosterId: number) => void;
}) {
  const [lens, setLens] = useState<MatrixLens>("wins");
  const active =
    teams.find((t) => t.rosterId === selectedRosterId) ?? teams[0];

  const W = 380;
  const H = 266;
  const pad = { l: 40, r: 16, t: 18, b: 30 };

  const minX = 1275;
  const maxX = 1735;
  const sx = (val: number) =>
    pad.l + ((val - minX) / (maxX - minX)) * (W - pad.l - pad.r);

  const minY = lens === "wins" ? 2 : 1380;
  const maxY = lens === "wins" ? 23 : 1655;
  const sy = (val: number) =>
    H - pad.b - ((val - minY) / (maxY - minY)) * (H - pad.t - pad.b);

  const avgPf = 1505;
  const avgPa = 1506;

  return (
    <Module
      title="Dominance vs. Schedule Luck"
      qualifier="All 14 Teams · W1–W13"
      status={
        <Tag variant={lens === "wins" ? "open" : "alert"}>
          {lens === "wins" ? "Wins vs PF" : "PF vs PA"}
        </Tag>
      }
      note="Switch lenses or tap any dot. Zach leads the league at 21–5 despite ranking 7th in PF (1553.2); Oscar leads the league in PF (1696.9) yet sits #6 after brutal schedule luck (1610.9 PA)."
    >
      <div className="space-y-3 p-3">
        {/* Lens Toggle */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setLens("wins")}
            className={cn(
              "min-h-[36px] border px-3 py-1 text-xs font-medium transition-colors",
              lens === "wins"
                ? "border-ink bg-ink text-paper"
                : "border-rule bg-paper text-ink-2 hover:border-ink",
            )}
          >
            Total Wins vs. PF
          </button>
          <button
            type="button"
            onClick={() => setLens("luck")}
            className={cn(
              "min-h-[36px] border px-3 py-1 text-xs font-medium transition-colors",
              lens === "luck"
                ? "border-ink bg-ink text-paper"
                : "border-rule bg-paper text-ink-2 hover:border-ink",
            )}
          >
            Schedule Luck (PF vs. PA)
          </button>
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full select-none overflow-visible"
          role="img"
          aria-label="Scatter plot comparing team points scored against wins or points against"
        >
          {/* Gridlines X */}
          {[1300, 1400, 1500, 1600, 1700].map((tick) => (
            <g key={tick}>
              <line
                x1={sx(tick)}
                y1={pad.t}
                x2={sx(tick)}
                y2={H - pad.b}
                stroke="var(--color-rule-2)"
                strokeWidth={0.8}
              />
              <text
                x={sx(tick)}
                y={H - pad.b + 13}
                textAnchor="middle"
                fontSize={8.5}
                fill="var(--color-ink-3)"
                className="num"
              >
                {tick}
              </text>
            </g>
          ))}

          {/* Gridlines Y */}
          {(lens === "wins" ? [5, 10, 15, 20] : [1400, 1480, 1560, 1640]).map(
            (tick) => (
              <g key={tick}>
                <line
                  x1={pad.l}
                  y1={sy(tick)}
                  x2={W - pad.r}
                  y2={sy(tick)}
                  stroke="var(--color-rule-2)"
                  strokeWidth={0.8}
                />
                <text
                  x={pad.l - 5}
                  y={sy(tick) + 3}
                  textAnchor="end"
                  fontSize={8.5}
                  fill="var(--color-ink-3)"
                  className="num"
                >
                  {tick}
                </text>
              </g>
            ),
          )}

          {/* Reference Lines & Quadrant Labels */}
          {lens === "wins" ? (
            <>
              <line
                x1={pad.l}
                y1={sy(15.5)}
                x2={W - pad.r}
                y2={sy(15.5)}
                stroke="var(--color-danger-ink)"
                strokeWidth={1.2}
                strokeDasharray="4 3"
              />
              <text
                x={pad.l + 4}
                y={sy(15.5) - 4}
                fontSize={8}
                fontWeight={700}
                fill="var(--color-danger-ink)"
              >
                PLAYOFF CUTLINE (TOP 6)
              </text>
            </>
          ) : (
            <>
              <line
                x1={sx(avgPf)}
                y1={pad.t}
                x2={sx(avgPf)}
                y2={H - pad.b}
                stroke="var(--color-rule)"
                strokeDasharray="3 3"
              />
              <line
                x1={pad.l}
                y1={sy(avgPa)}
                x2={W - pad.r}
                y2={sy(avgPa)}
                stroke="var(--color-rule)"
                strokeDasharray="3 3"
              />
              <text
                x={W - pad.r - 3}
                y={pad.t + 10}
                textAnchor="end"
                fontSize={7.5}
                fill="var(--color-danger-ink)"
              >
                HIGH PF · BRUTAL SCHEDULE
              </text>
              <text
                x={W - pad.r - 3}
                y={H - pad.b - 5}
                textAnchor="end"
                fontSize={7.5}
                fill="var(--color-positive-ink)"
              >
                HIGH PF · CRUISING
              </text>
              <text
                x={pad.l + 3}
                y={pad.t + 10}
                textAnchor="start"
                fontSize={7.5}
                fill="var(--color-ink-3)"
              >
                UNLUCKY + OUT
              </text>
            </>
          )}

          {/* Axis labels */}
          <text
            x={(pad.l + W - pad.r) / 2}
            y={H - 3}
            textAnchor="middle"
            fontSize={8.5}
            fill="var(--color-ink-3)"
          >
            Points For (Weeks 1–13)
          </text>
          <text
            x={10}
            y={(pad.t + H - pad.b) / 2}
            textAnchor="middle"
            fontSize={8.5}
            fill="var(--color-ink-3)"
            transform={`rotate(-90 10 ${(pad.t + H - pad.b) / 2})`}
          >
            {lens === "wins" ? "Total Wins" : "Points Against"}
          </text>

          {/* Dots */}
          {teams.map((team) => {
            const cx = sx(team.pf);
            const cy = sy(lens === "wins" ? team.wins : team.pa);
            const isSelected = team.rosterId === active.rosterId;
            const pos =
              (lens === "wins"
                ? WINS_LABEL_POS[team.rosterId]
                : LUCK_LABEL_POS[team.rosterId]) ?? {
                dx: 7,
                dy: 3,
                anchor: "start" as const,
              };
            const fill =
              team.seed <= 2
                ? "var(--color-signal)"
                : team.seed <= 6
                  ? "var(--color-positive)"
                  : team.seed <= 8
                    ? "var(--color-danger)"
                    : "var(--color-ink-3)";

            return (
              <g
                key={team.rosterId}
                onClick={() => onSelectRoster(team.rosterId)}
                className="cursor-pointer"
              >
                <circle cx={cx} cy={cy} r={14} fill="transparent" />
                {isSelected && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={8}
                    fill="none"
                    stroke="var(--color-ink)"
                    strokeWidth={1.6}
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSelected ? 5 : team.seed <= 8 ? 4.2 : 3.3}
                  fill={fill}
                  fillOpacity={team.seed <= 8 || isSelected ? 1 : 0.65}
                  stroke="var(--color-paper)"
                  strokeWidth={1.2}
                />
                <text
                  x={cx + pos.dx}
                  y={cy + pos.dy}
                  textAnchor={pos.anchor}
                  fontSize={isSelected ? 9.5 : team.seed <= 8 ? 8.5 : 8}
                  fontWeight={isSelected ? 700 : team.seed <= 8 ? 600 : 400}
                  fill={
                    isSelected
                      ? "var(--color-signal-ink)"
                      : team.seed <= 8
                        ? "var(--color-ink)"
                        : "var(--color-ink-3)"
                  }
                >
                  {team.shortName}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Tap Inspector */}
        <div className="flex flex-wrap items-center justify-between gap-2 border border-ink bg-paper-2 px-3 py-2 text-xs">
          <div className="flex items-center gap-2">
            <EntryMark
              logoURL={active.logoURL ?? undefined}
              label={active.teamName}
              size="sm"
            />
            <div>
              <p className="font-semibold text-ink">
                #{active.seed} {active.teamName}{" "}
                <span className="font-normal text-ink-3">
                  ({active.wins}–{active.losses})
                </span>
              </p>
              <p className="num text-[0.75rem] text-ink-2">
                PF {active.pf.toFixed(2)} · PA {active.pa.toFixed(2)} · Diff{" "}
                {active.pf - active.pa >= 0 ? "+" : ""}
                {(active.pf - active.pa).toFixed(1)}
              </p>
            </div>
          </div>
          <span className="num text-xs text-ink-2">
            H2H {active.h2hWins}–{active.h2hLosses} · Med {active.medWins}–
            {active.medLosses}
          </span>
        </div>
      </div>
    </Module>
  );
}
