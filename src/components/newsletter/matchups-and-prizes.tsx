"use client";

import { useMemo } from "react";
import { Module } from "@/components/ui/module";
import { Tag } from "@/components/ui/tag";
import { EntryMark } from "@/components/common/entry-mark";
import type { NewsletterIssue } from "@/data/newsletter-2026-w14";
import { getUnluckyRace } from "@/lib/newsletter-model";
import { cn } from "@/lib/utils";

/**
 * Week 14 Matchup Slate (with active bye/TNF alerts), Survivor 13-week
 * knockout crown, 4-way Unlucky Award race, Season High 181.02 card,
 * Payout Ledger, Past Champions Watch, and 2026 Trade Log.
 */
export function MatchupsAndPrizes({
  section,
  issue,
  selectedRosterId,
  onSelectRoster,
}: {
  section: string;
  issue: NewsletterIssue;
  selectedRosterId: number;
  onSelectRoster: (rosterId: number) => void;
}) {
  const teamById = useMemo(
    () => new Map(issue.teams.map((t) => [t.rosterId, t])),
    [issue.teams],
  );
  const unluckyRace = useMemo(() => getUnluckyRace(issue), [issue]);
  const survivorWinner = teamById.get(issue.survivorWinnerRosterId);

  const byeAlerts = useMemo(
    () => issue.teams.filter((t) => Boolean(t.rootingGuide.lineupAlert)),
    [issue.teams],
  );

  return (
    <div className="space-y-4">
      <section hidden={section !== "#matchups"}>
        <div className="space-y-2">
          {issue.week14Matchups.map((m) => {
            const home = teamById.get(m.homeRosterId),
              away = teamById.get(m.awayRosterId);
            if (!home || !away) return null;
            const selected = [home, away].some(
              (t) => t.rosterId === selectedRosterId,
            );
            return (
              <details key={m.id} open={selected} className="group bg-paper-0">
                <summary
                  className={cn(
                    "flex items-center gap-1.5 px-2 py-2.5 sm:px-3",
                    selected ? "bg-iris" : "bg-paper-0",
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
                      <span className="meta font-bold">{m.tag}</span>
                      <span className="text-[11px] text-ink-2">
                        {m.allTimeH2H}
                      </span>
                    </span>
                    <span className="grid grid-cols-[1fr_auto_1fr] items-center gap-1">
                      {[home, away].map((t, i) => (
                        <span
                          key={t.rosterId}
                          className={cn(
                            "flex min-w-0 items-center gap-1.5 text-xs font-bold",
                            i && "col-start-3 flex-row-reverse text-right",
                          )}
                        >
                          <EntryMark
                            size="xs"
                            label={t.teamName}
                            logoURL={t.logoURL ?? undefined}
                          />
                          <span className="min-w-0 [overflow-wrap:anywhere]">
                            <span className="num text-[10px]">#{t.seed} </span>
                            {t.shortName}
                            <span className="num block text-[10px] font-normal">
                              {t.wins}–{t.losses}
                            </span>
                          </span>
                        </span>
                      ))}
                      <span className="meta col-start-2 row-start-1 text-ink-2">
                        vs
                      </span>
                    </span>
                  </span>
                </summary>
                <div className="space-y-2 border-t border-rule px-3 py-2 text-xs leading-snug">
                  <p className="font-bold">{m.stakes}</p>
                  <p className="num text-[11px]">W1 · {m.week1Score}</p>
                  {m.tnfPlayers.length > 0 && (
                    <p>Thursday · {m.tnfPlayers.join(" · ")}</p>
                  )}
                  {m.alertNotes.map((a, i) => (
                    <p key={i} className="font-medium text-danger-ink">
                      {a}
                    </p>
                  ))}
                  {m.lineupNote && <p>{m.lineupNote}</p>}
                  <div className="flex flex-wrap gap-1">
                    {[home, away].map((t) => (
                      <button
                        type="button"
                        key={t.rosterId}
                        className="min-h-10 bg-paper-2 px-2 text-xs font-semibold"
                        onClick={() => {
                          onSelectRoster(t.rosterId);
                          window.location.hash = "#my-team";
                          window.scrollTo(0, 0);
                        }}
                      >
                        {t.shortName}’s guide ↗
                      </button>
                    ))}
                  </div>
                </div>
              </details>
            );
          })}
          {byeAlerts.length > 0 && (
            <details className="bg-paper-2 p-2">
              <summary className="meta flex min-h-10 items-center justify-between font-bold">
                Bye alerts · {issue.byeTeams.join(" / ")}
              </summary>
              {byeAlerts.map((t) => (
                <p key={t.rosterId} className="py-1 text-xs">
                  <strong>{t.teamName}</strong> ·{" "}
                  {t.rootingGuide.lineupAlert?.replace("BYE ALERT: ", "")}
                </p>
              ))}
            </details>
          )}
        </div>
      </section>

      {/* SIDE PRIZES, SURVIVOR, UNLUCKY & PAYOUTS */}
      <section
        hidden={section !== "#prizes"}
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        {/* Survivor Finale + Season High */}
        <div className="space-y-4 lg:col-span-6">
          <details className="bg-paper-0">
            <summary className="flex min-h-11 items-center gap-2 bg-iris px-3 text-xs font-bold">
              <span className="meta">Survivor · $10</span>
              <span className="ml-auto">{survivorWinner?.teamName} won</span>
            </summary>
            <div className="p-2">
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {[...issue.survivorEliminations].reverse().map((entry, idx) => (
                  <div
                    key={entry.week}
                    className={cn(
                      "border px-2 py-1.5 text-xs",
                      idx === 0
                        ? "border-danger-ink/70 bg-paper-2"
                        : "border-rule-2 bg-paper",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="meta text-ink-3">W{entry.week}</span>
                      <span className="num text-ink-2">
                        {entry.score.toFixed(2)}
                      </span>
                    </div>
                    <p className="font-medium text-ink-2 line-through decoration-danger-ink/50">
                      {entry.teamName}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </details>

          {/* Season High + Past Champs + Trades */}
          <Module
            title="Season high"
            qualifier={`${issue.seasonHigh.holdPct}% Hold Odds`}
          >
            <div className="space-y-2 p-2">
              <div className="px-1 py-1">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <p className="meta text-ink-3">Week 12</p>
                    <p className="text-sm font-bold text-ink">
                      {issue.seasonHigh.teamName} ({issue.seasonHigh.ownerName})
                    </p>
                  </div>
                  <p className="num text-xl font-bold text-ink">
                    {issue.seasonHigh.score.toFixed(2)}
                  </p>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1 text-xs">
                  {issue.seasonHigh.topPlayers.map((pl) => (
                    <div
                      key={pl.name}
                      className="flex items-center justify-between border border-rule bg-paper px-2 py-1"
                    >
                      <span className="min-w-0 text-ink">{pl.name}</span>
                      <span className="num font-medium text-ink-2">
                        {pl.points.toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <details className="border-t border-rule">
                <summary className="meta flex min-h-10 items-center justify-between font-bold">
                  Past champions
                </summary>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {[
                    { yr: 2022, name: "Rohan", seed: "#2" },
                    { yr: 2023, name: "Shaan", seed: "#4" },
                    { yr: 2024, name: "Oscar", seed: "#6" },
                    { yr: 2025, name: "Ben", seed: "#5" },
                  ].map((c) => (
                    <div
                      key={c.yr}
                      className="flex items-center justify-between border border-rule-2 px-2 py-1"
                    >
                      <span className="num font-bold text-ink">{c.yr}</span>
                      <span className="text-ink-2">
                        {c.name} ({c.seed})
                      </span>
                    </div>
                  ))}
                </div>
              </details>
              <details className="border-t border-rule">
                <summary className="meta flex min-h-10 items-center justify-between font-bold">
                  {issue.trades.length} trades
                </summary>
                <ul className="space-y-1 text-xs text-ink-2">
                  {issue.trades.map((tr, i) => (
                    <li key={i}>
                      <span className="num font-semibold text-ink">
                        Wk {tr.week}:
                      </span>{" "}
                      {tr.summary}
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          </Module>
        </div>

        {/* Unlucky Award Race + Payout Ledger */}
        <div className="space-y-4 lg:col-span-6">
          <Module
            title="Unlucky · $10"
            qualifier="Most Points Against · Wide Open"
            status={<Tag variant="alert">3-Way Finish</Tag>}
            note="Even though Extra Chromahomes leads by 13.98 PA, (Josh) Block Party faces red-hot bvelasco24 (123.7 avg) and is the 37.1% favorite to steal it in Week 14."
          >
            <div className="space-y-2.5 p-3">
              {unluckyRace.map((entry) => {
                const maxPa = unluckyRace[0]?.team.pa ?? 1630;
                const minBar = 1540;
                const widthPct = Math.max(
                  12,
                  ((entry.team.pa - minBar) / (maxPa - minBar)) * 100,
                );
                return (
                  <button
                    key={entry.team.rosterId}
                    type="button"
                    onClick={() => onSelectRoster(entry.team.rosterId)}
                    className="w-full border border-rule bg-paper p-2.5 text-left hover:border-ink"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <EntryMark
                          logoURL={entry.team.logoURL ?? undefined}
                          label={entry.team.teamName}
                          size="xs"
                        />
                        <span className="text-xs font-semibold text-ink">
                          {entry.team.teamName}
                        </span>
                      </div>
                      <div className="num shrink-0 text-xs">
                        <span className="font-bold text-ink">
                          {entry.team.pa.toFixed(2)} PA
                        </span>{" "}
                        <span className="text-danger-ink">
                          ({entry.team.simOdds.unluckyPct.toFixed(1)}%)
                        </span>
                      </div>
                    </div>
                    <div className="mt-1.5 h-2 w-full bg-paper-2">
                      <div
                        className="h-full bg-danger"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[0.6875rem] text-ink-2">
                      {entry.gapFromLeader === 0
                        ? "Current PA Leader"
                        : `-${entry.gapFromLeader.toFixed(2)} behind leader`}{" "}
                      · Faces{" "}
                      <strong>{entry.week14Opponent?.teamName ?? "—"}</strong> (
                      {entry.opponentAvg.toFixed(1)} avg)
                    </p>
                  </button>
                );
              })}
            </div>
          </Module>

          <Module
            title="Winnings"
            status={
              <Tag variant="money">
                ${issue.payoutSummary.expectedDues} Expected Dues
              </Tag>
            }
            note={`$${issue.payoutSummary.pendingAllocation} of expected dues remains unallocated. Longest touchdowns count through Week 17.`}
          >
            <details>
              <summary className="flex min-h-11 items-center justify-between px-3 text-xs font-bold">
                ${issue.payoutSummary.decidedTotal} won · $
                {issue.payoutSummary.trackedTotal} tracked
              </summary>
              <div className="divide-y divide-rule-2">
                {issue.payoutSummary.settledRows.map((row) => (
                  <div
                    key={row.rosterId}
                    className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-ink">
                        {row.teamName}
                      </span>{" "}
                      <span className="text-ink-3">
                        · {row.items.join(", ")}
                      </span>
                    </div>
                    <span className="num shrink-0 font-bold text-positive-ink">
                      ${row.decidedAmount}
                    </span>
                  </div>
                ))}
              </div>
            </details>
          </Module>
        </div>
      </section>
    </div>
  );
}
