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
  issue,
  selectedRosterId,
  onSelectRoster,
}: {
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
      {/* WEEK 14 MATCHUP SLATE */}
      <section id="matchups" className="scroll-mt-24">
        <Module
          title="Week 14 Finale Slate & Lineup Alerts"
          qualifier={`${issue.tnfKickoff} · Byes: ${issue.byeTeams.join(", ")}`}
          featured
          status={<Tag variant="alert">3 Bye Starters Flagged</Tag>}
          note="Every Week 14 matchup is a rematch of Week 1. Tap any team name inside a card to inspect their personalized rooting guide."
        >
          <div className="space-y-3 p-3">
            {/* Active Bye Lineup Alert Strip */}
            <div className="border-2 border-danger-ink/70 bg-paper-2 p-2.5">
              <p className="meta mb-1 font-bold text-danger-ink">
                Lineup Check Before Kickoff ({issue.byeTeams.join(" & ")} on Bye)
              </p>
              <div className="space-y-1 text-xs text-ink">
                {byeAlerts.map((t) => (
                  <p key={t.rosterId}>
                    <button
                      type="button"
                      onClick={() => onSelectRoster(t.rosterId)}
                      className="font-semibold underline decoration-rule hover:text-signal-ink"
                    >
                      {t.teamName}
                    </button>
                    : {t.rootingGuide.lineupAlert?.replace("BYE ALERT: ", "")}
                  </p>
                ))}
              </div>
            </div>

            {/* 7 Matchup Cards */}
            <div className="grid gap-3 md:grid-cols-2">
              {issue.week14Matchups.map((m) => {
                const home = teamById.get(m.homeRosterId);
                const away = teamById.get(m.awayRosterId);
                if (!home || !away) return null;
                const involvesSelected =
                  home.rosterId === selectedRosterId ||
                  away.rosterId === selectedRosterId;

                return (
                  <article
                    key={m.id}
                    className={cn(
                      "flex flex-col justify-between border p-3",
                      involvesSelected
                        ? "border-2 border-signal-ink bg-paper-2/70"
                        : "border-rule bg-paper",
                    )}
                  >
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2 border-b border-rule-2 pb-1.5">
                        <Tag
                          variant={
                            m.id === "M4" || m.id === "M6" ? "alert" : "open"
                          }
                        >
                          {m.tag}
                        </Tag>
                        <span className="meta text-ink-3">{m.allTimeH2H}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {[home, away].map((tm) => (
                          <button
                            key={tm.rosterId}
                            type="button"
                            onClick={() => onSelectRoster(tm.rosterId)}
                            className={cn(
                              "flex min-h-[48px] items-center gap-2 border px-2 py-1.5 text-left transition-colors",
                              tm.rosterId === selectedRosterId
                                ? "border-signal-ink bg-signal/10"
                                : "border-rule-2 bg-paper-2/40 hover:border-ink",
                            )}
                          >
                            <EntryMark
                              logoURL={tm.logoURL ?? undefined}
                              label={tm.teamName}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-ink">
                                #{tm.seed} {tm.teamName}
                              </p>
                              <p className="num text-[0.6875rem] text-ink-2">
                                {tm.wins}–{tm.losses} · {tm.pf.toFixed(1)}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>

                      <p className="mt-2 text-xs leading-snug text-ink">
                        {m.stakes}
                      </p>
                    </div>

                    <div className="mt-2.5 space-y-1 border-t border-rule-2 pt-2 text-[0.6875rem] text-ink-2">
                      <p>
                        <span className="meta text-ink-3">Wk 1:</span>{" "}
                        {m.week1Score}
                      </p>
                      {m.tnfPlayers.length > 0 ? (
                        <p className="text-signal-ink">
                          <span className="meta">TNF Tonight:</span>{" "}
                          {m.tnfPlayers.join("; ")}
                        </p>
                      ) : null}
                      {m.alertNotes.map((alert, i) => (
                        <p key={i} className="font-medium text-danger-ink">
                          ⚠ {alert}
                        </p>
                      ))}
                      {m.lineupNote ? <p>{m.lineupNote}</p> : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </Module>
      </section>

      {/* SIDE PRIZES, SURVIVOR, UNLUCKY & PAYOUTS */}
      <section
        id="prizes"
        className="grid gap-4 scroll-mt-24 lg:grid-cols-12"
      >
        {/* Survivor Finale + Season High */}
        <div className="space-y-4 lg:col-span-6">
          <Module
            title="Survivor Pool — Final Winner"
            qualifier="Week 13 Finale · $10"
            featured
            status={<Tag variant="settled">Mike Wins</Tag>}
            note="Thieneman Square went from Season High (181.02) in W12 to 72.82 in W13, handing Mike the Survivor crown despite Mike’s 97.52 loss."
          >
            <div className="space-y-3 p-3">
              {survivorWinner ? (
                <div className="flex items-center justify-between gap-3 border-2 border-positive-ink bg-positive/10 p-3">
                  <div className="flex items-center gap-2.5">
                    <EntryMark
                      logoURL={survivorWinner.logoURL ?? undefined}
                      label={survivorWinner.teamName}
                      size="md"
                    />
                    <div>
                      <p className="meta text-positive-ink">
                        Last Team Standing (14/14)
                      </p>
                      <p className="text-base font-bold text-ink">
                        {survivorWinner.teamName}{" "}
                        <span className="text-xs font-normal text-ink-2">
                          ({survivorWinner.ownerName})
                        </span>
                      </p>
                    </div>
                  </div>
                  <span className="num text-lg font-bold text-positive-ink">
                    $10
                  </span>
                </div>
              ) : null}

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
                    <p className="truncate font-medium text-ink-2 line-through decoration-danger-ink/50">
                      {entry.teamName}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Module>

          {/* Season High + Past Champs + Trades */}
          <Module
            title="Season High ($25) & League Lore"
            qualifier={`${issue.seasonHigh.holdPct}% Hold Odds`}
            status={<Tag variant="settled">181.02 · Wk 12</Tag>}
          >
            <div className="space-y-3 p-3">
              <div className="border border-gold bg-paper-2 p-3">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <p className="meta text-ink-3">Week 12 Explosion</p>
                    <p className="text-sm font-bold text-ink">
                      {issue.seasonHigh.teamName} ({issue.seasonHigh.ownerName})
                    </p>
                  </div>
                  <p className="num text-xl font-bold text-ink">
                    {issue.seasonHigh.score.toFixed(2)}
                  </p>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
                  {issue.seasonHigh.topPlayers.map((pl) => (
                    <div
                      key={pl.name}
                      className="flex items-center justify-between border border-rule bg-paper px-2 py-1"
                    >
                      <span className="truncate text-ink">{pl.name}</span>
                      <span className="num font-medium text-ink-2">
                        {pl.points.toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-rule pt-2.5">
                <p className="meta mb-1.5 text-ink-3">
                  Past Champions Watch (All 4 Sit in Top 6)
                </p>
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
              </div>

              <div className="border-t border-rule pt-2.5">
                <p className="meta mb-1.5 text-ink-3">
                  2026 Completed Trades ({issue.trades.length} All Season)
                </p>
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
              </div>
            </div>
          </Module>
        </div>

        {/* Unlucky Award Race + Payout Ledger */}
        <div className="space-y-4 lg:col-span-6">
          <Module
            title="Unlucky Award Watch ($10)"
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
                        <span className="truncate text-xs font-semibold text-ink">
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
                      <strong>
                        {entry.week14Opponent?.teamName ?? "—"}
                      </strong>{" "}
                      ({entry.opponentAvg.toFixed(1)} avg)
                    </p>
                  </button>
                );
              })}
            </div>
          </Module>

          <Module
            title="Money Ledger So Far"
            qualifier={`$${issue.payoutSummary.decidedTotal} / $${issue.payoutSummary.trackedTotal} Tracked`}
            status={
              <Tag variant="money">
                ${issue.payoutSummary.expectedDues} Expected Dues
              </Tag>
            }
            note={`${issue.payoutSummary.longestTdNote} Remaining $${issue.payoutSummary.pendingAllocation} dues allocation (e.g. 2nd/3rd/Busted) is still pending confirmation.`}
          >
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
          </Module>
        </div>
      </section>
    </div>
  );
}
