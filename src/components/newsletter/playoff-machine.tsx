"use client";

import { useMemo, useState } from "react";
import { Module } from "@/components/ui/module";
import { Tag } from "@/components/ui/tag";
import { EntryMark } from "@/components/common/entry-mark";
import type { NewsletterIssue } from "@/data/newsletter-2026-w14";
import {
  PLAYOFF_MACHINE_PRESETS,
  getDefaultPlayoffMachineInput,
  resolvePlayoffMachine,
  type PlayoffMachineInput,
  type PlayoffPreset,
} from "@/lib/newsletter-model";
import { cn } from "@/lib/utils";

/**
 * Interactive thumb-friendly Week 14 Playoff Machine: tap H2H winners +
 * top-7 median toggles (or 4 presets) to watch the 6-team Week 15 bracket shift live.
 */
export function PlayoffMachine({
  issue,
  selectedRosterId,
  onSelectRoster,
}: {
  issue: NewsletterIssue;
  selectedRosterId: number;
  onSelectRoster: (rosterId: number) => void;
}) {
  const [input, setInput] = useState<PlayoffMachineInput>(
    getDefaultPlayoffMachineInput,
  );
  const [activePresetId, setActivePresetId] = useState<string | null>("chalk");

  const teamById = useMemo(
    () => new Map(issue.teams.map((t) => [t.rosterId, t])),
    [issue.teams],
  );

  const result = useMemo(
    () => resolvePlayoffMachine(issue, input),
    [issue, input],
  );

  const applyPreset = (preset: PlayoffPreset) => {
    setInput({
      h2hWinners: { ...preset.input.h2hWinners },
      medianWinners: [...preset.input.medianWinners],
    });
    setActivePresetId(preset.id);
  };

  const setH2H = (matchupId: string, winnerId: number) => {
    setActivePresetId(null);
    setInput((prev) => ({
      ...prev,
      h2hWinners: { ...prev.h2hWinners, [matchupId]: winnerId },
    }));
  };

  const toggleMedian = (rosterId: number) => {
    setActivePresetId(null);
    setInput((prev) => {
      const exists = prev.medianWinners.includes(rosterId);
      const next = exists
        ? prev.medianWinners.filter((id) => id !== rosterId)
        : [...prev.medianWinners, rosterId];
      return { ...prev, medianWinners: next };
    });
  };

  const medianSet = new Set(input.medianWinners);
  const valid = result.isValidMedianCount && !result.conflicts.length;
  const selected =
    result.standings.find((r) => r.team.rosterId === selectedRosterId) ??
    result.standings[0];

  return (
    <Module
      title="Playoff machine"
      featured
      status={
        <Tag variant={valid ? "settled" : "alert"}>
          {result.medianCount}/7 Median Picks
        </Tag>
      }
      note="Projected points break ties using season averages adjusted for the two picks."
    >
      <div className="space-y-4 p-3">
        <div>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {PLAYOFF_MACHINE_PRESETS.map((preset) => {
              const isSelected = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => applyPreset(preset)}
                  className={cn(
                    "min-h-[40px] shrink-0 border px-3 py-1.5 text-xs font-medium transition-colors",
                    isSelected
                      ? "border-ink bg-ink text-paper"
                      : "border-rule bg-paper text-ink hover:border-ink",
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
          <div role="status" className="mt-2">
            {valid ? (
              <div className="pcb-obsidian space-y-2 p-3 text-xs text-paper">
                <div className="flex items-center justify-between gap-2">
                  <strong className="min-w-0 text-sm">
                    {selected.team.teamName}
                  </strong>
                  <span className="num shrink-0 bg-butter px-1.5 py-1 font-bold text-ink">
                    #{selected.newSeed} · {selected.qualification.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between gap-1 font-bold">
                  <span>6 · {result.standings[5].team.shortName} in</span>
                  <span>7 · {result.standings[6].team.shortName} out</span>
                </div>
              </div>
            ) : (
              <div className="border-l-4 border-danger-ink bg-paper p-2 text-xs font-bold text-danger-ink">
                {!result.isValidMedianCount && (
                  <p>
                    Pick {Math.abs(7 - result.medianCount)}{" "}
                    {result.medianCount < 7 ? "more" : "fewer"} above median.
                  </p>
                )}
                {result.conflicts.length > 0 && (
                  <p>
                    Check the highlighted games. A winner must beat the median
                    if the loser does.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <details className="bg-paper-2">
              <summary className="meta flex min-h-11 items-center justify-between px-2 font-bold">
                Edit winners &amp; median
              </summary>
              <div className="space-y-2">
                {issue.week14Matchups.map((m) => {
                  const home = teamById.get(m.homeRosterId);
                  const away = teamById.get(m.awayRosterId);
                  if (!home || !away) return null;
                  const winnerId = input.h2hWinners[m.id] ?? m.favoriteRosterId;

                  return (
                    <div
                      key={m.id}
                      className={cn(
                        "border bg-paper-0 p-2",
                        result.conflicts.includes(m.id)
                          ? "border-danger-ink border-l-4"
                          : "border-rule",
                      )}
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <span className="meta text-ink-3">{m.tag}</span>
                        {result.conflicts.includes(m.id) && (
                          <strong className="text-xs text-danger-ink">
                            Check median
                          </strong>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-1.5 md:grid-cols-2">
                        {[home, away].map((team) => {
                          const isH2HWin = winnerId === team.rosterId;
                          const isMedWin = medianSet.has(team.rosterId);
                          return (
                            <div
                              key={team.rosterId}
                              className="flex items-stretch gap-1"
                            >
                              <button
                                type="button"
                                aria-pressed={isH2HWin}
                                onClick={() => setH2H(m.id, team.rosterId)}
                                className={cn(
                                  "flex min-h-[42px] min-w-0 flex-1 items-center gap-2 border px-2 py-1 text-left transition-colors",
                                  isH2HWin
                                    ? "border-ink bg-ink text-paper"
                                    : "border-rule bg-paper text-ink hover:border-ink",
                                )}
                              >
                                <span className="num text-[0.6875rem] opacity-75">
                                  #{team.seed}
                                </span>
                                <EntryMark
                                  logoURL={team.logoURL ?? undefined}
                                  label={team.teamName}
                                  size="xs"
                                />
                                <span className="min-w-0 flex-1 text-xs font-medium">
                                  {team.teamName}
                                </span>
                                {isH2HWin ? (
                                  <span className="meta shrink-0 text-[0.55rem]">
                                    WIN
                                  </span>
                                ) : null}
                              </button>

                              <button
                                type="button"
                                onClick={() => toggleMedian(team.rosterId)}
                                aria-label={`${team.teamName} above median`}
                                aria-pressed={isMedWin}
                                className={cn(
                                  "meta min-h-[42px] shrink-0 border px-2 text-[0.5625rem] transition-colors",
                                  isMedWin
                                    ? "border-positive-ink bg-positive-ink text-paper font-bold"
                                    : "border-rule bg-paper text-ink-3 hover:border-ink hover:text-ink",
                                )}
                              >
                                +MED
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="num px-2 py-2 text-xs">
                {result.medianCount}/7 above median ·{" "}
                {valid ? "Projection ready" : "Check picks"}
              </p>
            </details>
          </div>

          {/* Right: Week 15 bracket + Top 8 Table */}
          {valid && (
            <div className="space-y-3 lg:col-span-5">
              <div className="border border-ink bg-paper p-3">
                <div className="mb-2 border-b border-rule pb-1.5">
                  <p className="meta font-bold text-ink">Week 15 bracket</p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    {[result.bracket.bye1, result.bracket.bye2].map((row) => (
                      <div
                        key={row.team.rosterId}
                        className="border border-signal-ink/50 bg-signal/5 px-2.5 py-2"
                      >
                        <p className="meta text-signal-ink">
                          #{row.newSeed} First-Round Bye
                        </p>
                        <p className="font-semibold text-ink">
                          {row.team.teamName}
                        </p>
                        <p className="num text-[0.6875rem] text-ink-2">
                          {row.finalWins}–{row.finalLosses} ·{" "}
                          {row.projectedPf.toFixed(1)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {[
                    {
                      label: "Quarterfinal A (#3 vs #6)",
                      pair: result.bracket.qf1,
                    },
                    {
                      label: "Quarterfinal B (#4 vs #5)",
                      pair: result.bracket.qf2,
                    },
                  ].map((qf) => (
                    <div
                      key={qf.label}
                      className="border border-rule bg-paper-2/60 px-2.5 py-2"
                    >
                      <p className="meta mb-1 text-ink-3">{qf.label}</p>
                      <div className="flex items-center justify-between gap-2">
                        <span className="min-w-0 font-medium text-ink">
                          #{qf.pair[0].newSeed} {qf.pair[0].team.teamName}{" "}
                          <span className="num text-ink-3">
                            ({qf.pair[0].finalWins}–{qf.pair[0].finalLosses})
                          </span>
                        </span>
                        <span className="meta text-ink-3">vs</span>
                        <span className="min-w-0 text-right font-medium text-ink">
                          #{qf.pair[1].newSeed} {qf.pair[1].team.teamName}{" "}
                          <span className="num text-ink-3">
                            ({qf.pair[1].finalWins}–{qf.pair[1].finalLosses})
                          </span>
                        </span>
                      </div>
                    </div>
                  ))}

                  <div className="flex items-center justify-between border border-dashed border-danger-ink/50 px-2.5 py-1.5 text-xs">
                    <span className="meta text-danger-ink">First Team Out</span>
                    <span className="min-w-0 font-medium text-ink">
                      #{result.bracket.firstOut.newSeed}{" "}
                      {result.bracket.firstOut.team.teamName} (
                      {result.bracket.firstOut.finalWins}–
                      {result.bracket.firstOut.finalLosses})
                    </span>
                  </div>
                </div>
              </div>

              {/* Projected #1-#8 Seeds */}
              <div className="border border-rule">
                <div className="border-b border-rule bg-paper-2 px-3 py-1.5">
                  <p className="meta text-ink-3">Projected Top 8 Standings</p>
                </div>
                <div className="divide-y divide-rule-2">
                  {result.standings.slice(0, 8).map((row) => {
                    const isSelected = row.team.rosterId === selectedRosterId;
                    return (
                      <button
                        key={row.team.rosterId}
                        type="button"
                        onClick={() => onSelectRoster(row.team.rosterId)}
                        className={cn(
                          "flex w-full items-center justify-between gap-2 px-3 py-1.5 text-left text-xs",
                          row.newSeed === 7 &&
                            "border-t-2 border-dashed border-danger-ink/50",
                          isSelected
                            ? "bg-paper-2"
                            : "bg-paper hover:bg-paper-2/60",
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="num w-4 font-bold text-ink">
                            #{row.newSeed}
                          </span>
                          <span
                            className={cn(
                              "num w-6 text-[0.6875rem]",
                              row.seedDelta > 0
                                ? "text-positive-ink"
                                : row.seedDelta < 0
                                  ? "text-danger-ink"
                                  : "text-ink-3",
                            )}
                          >
                            {row.seedDelta > 0
                              ? `▲${row.seedDelta}`
                              : row.seedDelta < 0
                                ? `▼${Math.abs(row.seedDelta)}`
                                : "—"}
                          </span>
                          <span className="min-w-0 font-medium text-ink">
                            {row.team.teamName}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <span className="num text-ink-2">
                            {row.finalWins}–{row.finalLosses}
                          </span>
                          <Tag
                            variant={
                              row.qualification === "bye"
                                ? "signal"
                                : row.qualification === "in"
                                  ? "settled"
                                  : "out"
                            }
                          >
                            {row.qualification === "bye"
                              ? "BYE"
                              : row.qualification === "in"
                                ? "IN"
                                : "OUT"}
                          </Tag>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Module>
  );
}
