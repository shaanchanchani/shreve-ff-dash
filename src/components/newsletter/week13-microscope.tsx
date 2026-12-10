"use client";

import { useMemo, useState } from "react";
import { Module } from "@/components/ui/module";
import { Tag } from "@/components/ui/tag";
import { EntryMark } from "@/components/common/entry-mark";
import type { NewsletterIssue, NewsletterTeam } from "@/data/newsletter-2026-w14";
import { cn } from "@/lib/utils";

/**
 * Mobile-first SVG spectrum + zoomed 97–105.5 inset highlighting the
 * 0.06-point Week 13 median swing (99.84 vs 99.90 around 99.87).
 */
export function Week13Microscope({
  issue,
  selectedRosterId,
  onSelectRoster,
}: {
  issue: NewsletterIssue;
  selectedRosterId: number;
  onSelectRoster: (rosterId: number) => void;
}) {
  const [inspectId, setInspectId] = useState<number>(8); // Default to Oscar (99.84)

  const rows = useMemo(() => {
    const byId = new Map<number, NewsletterTeam>();
    issue.teams.forEach((t) => byId.set(t.rosterId, t));

    const resultMap = new Map<
      number,
      { oppName: string; oppScore: number; h2h: "W" | "L" }
    >();
    issue.week13Results.forEach((pair) => {
      const a = byId.get(pair.teamAId);
      const b = byId.get(pair.teamBId);
      if (!a || !b) return;
      resultMap.set(pair.teamAId, {
        oppName: b.shortName,
        oppScore: pair.scoreB,
        h2h: pair.scoreA > pair.scoreB ? "W" : "L",
      });
      resultMap.set(pair.teamBId, {
        oppName: a.shortName,
        oppScore: pair.scoreA,
        h2h: pair.scoreB > pair.scoreA ? "W" : "L",
      });
    });

    return [...issue.teams]
      .map((team) => {
        const score = team.weeklyScores[12] ?? 0;
        const delta = score - issue.week13Median;
        const opp = resultMap.get(team.rosterId);
        return {
          team,
          score,
          delta,
          beatMed: delta > 0,
          oppName: opp?.oppName ?? "—",
          oppScore: opp?.oppScore ?? 0,
          h2h: opp?.h2h ?? "L",
        };
      })
      .sort((a, b) => a.score - b.score);
  }, [issue]);

  const active =
    rows.find((r) => r.team.rosterId === inspectId) ??
    rows.find((r) => r.team.rosterId === selectedRosterId) ??
    rows[0];

  // Full spectrum SVG coordinates (70..158)
  const W = 368;
  const H1 = 76;
  const padL = 16;
  const padR = 16;
  const xFull = (val: number) =>
    padL + ((val - 70) / (158 - 70)) * (W - padL - padR);

  // Zoomed inset SVG coordinates (96.5..106.0)
  const H2 = 96;
  const zoomMin = 96.5;
  const zoomMax = 106.0;
  const xZoom = (val: number) =>
    padL + ((val - zoomMin) / (zoomMax - zoomMin)) * (W - padL - padR);
  const zoomRows = rows.filter(
    (r) => r.score >= zoomMin && r.score <= zoomMax,
  );

  // Stagger vertical stems inside zoomed band so labels never collide
  const zoomLanes = [22, 42, 64, 22, 42];

  return (
    <Module
      title="The 0.06-Point Shockwave"
      qualifier={`Week 13 · Median ${issue.week13Median.toFixed(2)}`}
      featured
      status={<Tag variant="alert">2-Game Swing</Tag>}
      note="Tap any dot or chip to inspect a team’s Week 13 score. Zach (99.90) beat Oscar (99.84) by 0.06 pts right across the 99.87 median — flipping both the H2H and median games in one shot."
    >
      <div className="space-y-3 p-3">
        {/* Callout strip */}
        <div className="grid grid-cols-2 gap-2 border border-rule bg-paper-2 p-2.5 sm:grid-cols-4">
          <div>
            <p className="meta text-ink-3">Median Line</p>
            <p className="num text-base font-bold text-ink">99.87</p>
          </div>
          <div>
            <p className="meta text-positive-ink">I love Gais</p>
            <p className="num text-base font-bold text-positive-ink">
              99.90 <span className="text-[0.6875rem]">(+0.03)</span>
            </p>
          </div>
          <div>
            <p className="meta text-danger-ink">(Josh) Block Party</p>
            <p className="num text-base font-bold text-danger-ink">
              99.84 <span className="text-[0.6875rem]">(−0.03)</span>
            </p>
          </div>
          <div>
            <p className="meta text-ink-3">Wk 13 High ($10)</p>
            <p className="num text-base font-bold text-ink">
              154.16 <span className="text-[0.6875rem] font-normal">Joe</span>
            </p>
          </div>
        </div>

        {/* SVG 1: Full Week 13 Score Spectrum */}
        <div>
          <p className="meta mb-1 text-ink-3">
            Full Week 13 Spread (72.82 → 154.16)
          </p>
          <svg
            viewBox={`0 0 ${W} ${H1}`}
            className="w-full select-none overflow-visible"
            role="img"
            aria-label="Week 13 scores along the league median line"
          >
            {/* Shaded zoom window */}
            <rect
              x={xFull(zoomMin)}
              y={8}
              width={xFull(zoomMax) - xFull(zoomMin)}
              height={46}
              fill="var(--color-signal)"
              fillOpacity={0.09}
              stroke="var(--color-signal-ink)"
              strokeDasharray="3 2"
              strokeWidth={1}
            />
            {/* Baseline */}
            <line
              x1={padL}
              y1={36}
              x2={W - padR}
              y2={36}
              stroke="var(--color-rule)"
              strokeWidth={1.5}
            />
            {/* Median rule */}
            <line
              x1={xFull(issue.week13Median)}
              y1={6}
              x2={xFull(issue.week13Median)}
              y2={58}
              stroke="var(--color-ink)"
              strokeWidth={1.5}
              strokeDasharray="2 2"
            />
            {/* Ticks */}
            {[75, 100, 125, 150].map((tick) => (
              <g key={tick}>
                <line
                  x1={xFull(tick)}
                  y1={56}
                  x2={xFull(tick)}
                  y2={61}
                  stroke="var(--color-rule)"
                />
                <text
                  x={xFull(tick)}
                  y={71}
                  textAnchor="middle"
                  fontSize={9}
                  fill="var(--color-ink-3)"
                  className="num"
                >
                  {tick}
                </text>
              </g>
            ))}

            {/* Points */}
            {rows.map((r) => {
              const cx = xFull(r.score);
              const isInspected = r.team.rosterId === active.team.rosterId;
              const isSelected = r.team.rosterId === selectedRosterId;
              const fill = r.beatMed
                ? "var(--color-positive)"
                : "var(--color-danger)";
              return (
                <g
                  key={r.team.rosterId}
                  onClick={() => {
                    setInspectId(r.team.rosterId);
                    onSelectRoster(r.team.rosterId);
                  }}
                  className="cursor-pointer"
                >
                  <circle cx={cx} cy={36} r={14} fill="transparent" />
                  {(isInspected || isSelected) && (
                    <circle
                      cx={cx}
                      cy={36}
                      r={7}
                      fill="none"
                      stroke="var(--color-signal-ink)"
                      strokeWidth={1.5}
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={36}
                    r={isInspected ? 4.5 : 3.5}
                    fill={fill}
                    stroke="var(--color-paper)"
                    strokeWidth={1.2}
                  />
                </g>
              );
            })}

            {/* Label extremes */}
            <text
              x={xFull(72.82)}
              y={17}
              textAnchor="start"
              fontSize={9}
              fill="var(--color-danger-ink)"
              className="num"
            >
              Aidan 72.82 (Out)
            </text>
            <text
              x={xFull(154.16)}
              y={17}
              textAnchor="end"
              fontSize={9}
              fill="var(--color-positive-ink)"
              className="num"
            >
              Joe 154.16 (High)
            </text>
          </svg>
        </div>

        {/* SVG 2: Zoomed Microscope Band (96.5 - 106.0) */}
        <div className="border-t border-rule pt-2.5">
          <div className="mb-1 flex items-center justify-between gap-2">
            <p className="meta text-signal-ink">
              Zoom Inset: 96.5 – 106.0 (5 Teams Packed Inside 7.8 pts)
            </p>
          </div>
          <svg
            viewBox={`0 0 ${W} ${H2}`}
            className="w-full select-none overflow-visible"
            role="img"
            aria-label="Zoomed view of the 99.87 median cliff"
          >
            {/* Below / Above background halves */}
            <rect
              x={padL}
              y={8}
              width={xZoom(issue.week13Median) - padL}
              height={70}
              fill="var(--color-danger)"
              fillOpacity={0.05}
            />
            <rect
              x={xZoom(issue.week13Median)}
              y={8}
              width={W - padR - xZoom(issue.week13Median)}
              height={70}
              fill="var(--color-positive)"
              fillOpacity={0.05}
            />
            <line
              x1={padL}
              y1={78}
              x2={W - padR}
              y2={78}
              stroke="var(--color-rule)"
              strokeWidth={1.2}
            />
            <line
              x1={xZoom(issue.week13Median)}
              y1={4}
              x2={xZoom(issue.week13Median)}
              y2={80}
              stroke="var(--color-ink)"
              strokeWidth={2}
            />
            <text
              x={xZoom(issue.week13Median)}
              y={92}
              textAnchor="middle"
              fontSize={9.5}
              fontWeight={700}
              fill="var(--color-ink)"
              className="num"
            >
              MEDIAN 99.87
            </text>

            {[97, 99, 101, 103, 105].map((tick) => (
              <text
                key={tick}
                x={xZoom(tick)}
                y={92}
                textAnchor="middle"
                fontSize={8.5}
                fill="var(--color-ink-3)"
                className="num"
              >
                {tick}
              </text>
            ))}

            {zoomRows.map((r, idx) => {
              const cx = xZoom(r.score);
              const cy = zoomLanes[idx % zoomLanes.length];
              const anchor =
                r.team.rosterId === 8
                  ? "end"
                  : r.team.rosterId === 9
                    ? "start"
                    : "middle";
              const dx =
                r.team.rosterId === 8 ? -7 : r.team.rosterId === 9 ? 7 : 0;
              const isInspected = r.team.rosterId === active.team.rosterId;
              const col = r.beatMed
                ? "var(--color-positive-ink)"
                : "var(--color-danger-ink)";
              return (
                <g
                  key={r.team.rosterId}
                  onClick={() => {
                    setInspectId(r.team.rosterId);
                    onSelectRoster(r.team.rosterId);
                  }}
                  className="cursor-pointer"
                >
                  <line
                    x1={cx}
                    y1={cy}
                    x2={cx}
                    y2={78}
                    stroke={col}
                    strokeWidth={isInspected ? 2 : 1.2}
                    strokeDasharray={isInspected ? undefined : "2 2"}
                  />
                  <circle cx={cx} cy={cy} r={15} fill="transparent" />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isInspected ? 5.5 : 4}
                    fill={
                      r.beatMed
                        ? "var(--color-positive)"
                        : "var(--color-danger)"
                    }
                    stroke="var(--color-ink)"
                    strokeWidth={isInspected ? 1.8 : 1}
                  />
                  <text
                    x={cx + dx}
                    y={cy - 8}
                    textAnchor={anchor}
                    fontSize={9.5}
                    fontWeight={isInspected ? 700 : 500}
                    fill={col}
                    className="num"
                  >
                    {r.team.shortName} {r.score.toFixed(2)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Scrollable quick-select chips for all 14 Week 13 teams */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scroll-rail">
          {rows.map((r) => {
            const isActive = r.team.rosterId === active.team.rosterId;
            return (
              <button
                key={r.team.rosterId}
                type="button"
                onClick={() => {
                  setInspectId(r.team.rosterId);
                  onSelectRoster(r.team.rosterId);
                }}
                className={cn(
                  "flex min-h-[38px] shrink-0 items-center gap-1.5 border px-2 py-1 text-xs transition-colors",
                  isActive
                    ? "border-ink bg-ink text-paper"
                    : "border-rule bg-paper text-ink hover:border-ink",
                )}
              >
                <span className="font-medium">{r.team.shortName}</span>
                <span
                  className={cn(
                    "num text-[0.75rem]",
                    isActive
                      ? "text-paper/85"
                      : r.beatMed
                        ? "text-positive-ink"
                        : "text-danger-ink",
                  )}
                >
                  {r.score.toFixed(2)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Inline Inspector Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border border-ink bg-paper-2 px-3 py-2">
          <div className="flex items-center gap-2">
            <EntryMark
              logoURL={active.team.logoURL ?? undefined}
              label={active.team.teamName}
              size="sm"
            />
            <div>
              <p className="text-xs font-semibold text-ink">
                {active.team.teamName}{" "}
                <span className="font-normal text-ink-3">
                  ({active.team.ownerName})
                </span>
              </p>
              <p className="text-[0.75rem] text-ink-2">
                H2H: {active.h2h} vs. {active.oppName} ({active.oppScore.toFixed(2)}) ·
                Med:{" "}
                <span
                  className={
                    active.beatMed ? "text-positive-ink" : "text-danger-ink"
                  }
                >
                  {active.delta >= 0 ? "+" : ""}
                  {active.delta.toFixed(2)}
                </span>
              </p>
            </div>
          </div>
          <Tag variant={active.beatMed ? "settled" : "alert"}>
            {active.beatMed ? "2–0 / Beat Med" : "Missed Med"}
          </Tag>
        </div>
      </div>
    </Module>
  );
}
