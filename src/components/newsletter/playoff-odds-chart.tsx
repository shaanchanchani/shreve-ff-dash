"use client";

import { useState } from "react";
import { Module } from "@/components/ui/module";
import { EntryMark } from "@/components/common/entry-mark";
import type { NewsletterTeam } from "@/data/newsletter-2026-w14";
import { cn } from "@/lib/utils";

/**
 * Top 8 playoff & bye probability bars with tap-to-expand inline seed matrix
 * and 2-0 / 1-1 / 0-2 conditional Week 14 cards (mobile-first, zero hover tooltips).
 */
export function PlayoffOddsChart({
  teams,
  selectedRosterId,
  onSelectRoster,
}: {
  teams: NewsletterTeam[];
  selectedRosterId: number;
  onSelectRoster: (rosterId: number) => void;
}) {
  const contenders = teams.filter((team) => team.simOdds.playoffPct > 0);
  const selected = teams.find((team) => team.rosterId === selectedRosterId);
  const [closedId, setClosedId] = useState<number | null>(null);
  const inspectedId = closedId === selectedRosterId ? null : selectedRosterId;
  const handleTap = (rosterId: number) => {
    setClosedId(inspectedId === rosterId ? rosterId : null);
    onSelectRoster(rosterId);
  };

  return (
    <Module
      title="Playoff & bye odds"
      qualifier="100,000 Monte Carlo Sims"
      featured
    >
      <div className="space-y-3 p-3">
        {selected && selected.simOdds.playoffPct === 0 && (
          <p className="border-l-4 border-ink bg-paper-2 p-2 text-xs">
            <strong>{selected.teamName}</strong> · No playoff berths in the Week
            14 simulations.
          </p>
        )}
        {/* Legend */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.6875rem] text-ink-2">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 bg-signal" />
            First-Round Bye (#1–#2)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 bg-positive" />
            Playoff Berth (#3–#6)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 border border-rule bg-paper-2" />
            Miss Playoffs
          </span>
        </div>

        {/* Stacked horizontal probability bars */}
        <div className="divide-y divide-rule-2 border border-rule">
          {contenders.map((team, idx) => {
            const bye = team.simOdds.byePct;
            const po = team.simOdds.playoffPct;
            const poOnly = Math.max(0, po - bye);
            const isExpanded = team.rosterId === inspectedId;
            const isHighlighted = team.rosterId === selectedRosterId;
            const showCutline = idx === 6;

            return (
              <div key={team.rosterId}>
                {showCutline ? (
                  <div className="flex items-center justify-between border-y border-dashed border-danger-ink/60 bg-paper-2 px-3 py-1">
                    <span className="meta text-danger-ink">Playoff cut</span>
                    <span className="meta text-ink-3">PF Tiebreak</span>
                  </div>
                ) : null}

                <button
                  type="button"
                  onClick={() => handleTap(team.rosterId)}
                  aria-expanded={isExpanded}
                  className={cn(
                    "w-full px-3 py-2.5 text-left transition-colors",
                    isExpanded
                      ? "bg-paper-2"
                      : isHighlighted
                        ? "bg-paper-2/60"
                        : "bg-paper hover:bg-paper-2/60",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="num w-4 text-xs text-ink-3">
                        #{team.seed}
                      </span>
                      <EntryMark
                        logoURL={team.logoURL ?? undefined}
                        label={team.teamName}
                        size="xs"
                      />
                      <span className="min-w-0 text-[0.8125rem] font-semibold text-ink">
                        {team.teamName}
                      </span>
                      <span className="num hidden text-xs text-ink-3 sm:inline">
                        {team.wins}–{team.losses} · {team.pf.toFixed(1)}
                      </span>
                    </div>

                    <div className="flex shrink-0 flex-col-reverse items-end sm:flex-row sm:gap-2.5">
                      <span className="num text-[10px] text-signal-ink sm:text-xs">
                        {bye > 0 ? `${bye.toFixed(1)}% Bye` : "0% Bye"}
                      </span>
                      <span className="num w-14 text-right text-[0.8125rem] font-bold text-ink">
                        {po < 0.1 && po > 0 ? "<0.1%" : `${po.toFixed(1)}%`}
                      </span>
                    </div>
                  </div>

                  {/* Mobile subline */}
                  <p className="num mt-0.5 text-[0.6875rem] text-ink-3 sm:hidden">
                    {team.wins}–{team.losses} · {team.pf.toFixed(1)} PF
                  </p>

                  {/* Probability bar */}
                  <div className="mt-1.5 flex h-3.5 w-full overflow-hidden border border-rule bg-paper-2">
                    {bye > 0 && (
                      <div
                        className="h-full bg-signal"
                        style={{ width: `${bye}%` }}
                      />
                    )}
                    {poOnly > 0 && (
                      <div
                        className="h-full bg-positive"
                        style={{
                          width: `${Math.max(poOnly, po > 0 ? 1 : 0)}%`,
                        }}
                      />
                    )}
                  </div>
                </button>

                {/* Inline drawer on tap */}
                {isExpanded ? (
                  <div className="space-y-2.5 border-t border-rule bg-paper px-3 py-3">
                    <div>
                      <p className="meta mb-1.5 text-ink-3">
                        Seed Distribution (#1 – #8)
                      </p>
                      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
                        {team.simOdds.seedDist.map((pct, sIdx) => (
                          <div
                            key={sIdx}
                            className={cn(
                              "border px-0.5 py-1 text-center",
                              pct >= 20
                                ? sIdx < 2
                                  ? "border-signal-ink bg-signal/10"
                                  : sIdx < 6
                                    ? "border-positive-ink bg-positive/10"
                                    : "border-ink bg-paper-2"
                                : "border-rule-2 bg-paper",
                            )}
                          >
                            <p className="meta text-ink-3">#{sIdx + 1}</p>
                            <p className="num text-[11px] font-medium text-ink">
                              {pct === 0
                                ? "—"
                                : pct < 0.1
                                  ? "<0.1%"
                                  : `${pct.toFixed(1)}%`}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="meta mb-1.5 text-ink-3">
                        If Week 14 Record Is…
                      </p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          {
                            label: "2–0 Week",
                            data: team.simOdds.conditional.twoZero,
                          },
                          {
                            label: "1–1 Split",
                            data: team.simOdds.conditional.oneOne,
                          },
                          {
                            label: "0–2 Slide",
                            data: team.simOdds.conditional.zeroTwo,
                          },
                        ].map((cond) => (
                          <div
                            key={cond.label}
                            className="border border-rule bg-paper-2 px-1 py-1.5"
                          >
                            <p className="meta text-ink-3">{cond.label}</p>
                            <p className="num text-xs font-bold text-ink">
                              {cond.data.po.toFixed(1)}% PO
                            </p>
                            <p className="num text-[0.6875rem] text-signal-ink">
                              {cond.data.bye.toFixed(1)}% Bye
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </Module>
  );
}
