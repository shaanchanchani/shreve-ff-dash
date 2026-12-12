/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useState } from "react";
import { EntryMark, PlayerMark } from "@/components/common/entry-mark";
import { ScaffoldingNodes } from "@/components/common/lore-bits";
import { ReceiptDrawer } from "@/components/common/receipt-drawer";
import { getLoreForTeam, SGP_VOID_STUB } from "@/data/league-lore";
import {
  SEASON_PAYOUT,
  SURVIVOR_PAYOUT,
  UNLUCKY_PAYOUT,
  LONGEST_RUSH_TD_PAYOUT,
  type LongestCard,
} from "@/lib/prize-calculations";
import { survivorState } from "@/lib/payout-model";
import { seasonRules } from "@/lib/standings";
import type { LiveWeek, PrizeData, TeamStanding } from "@/types/prizes";
import styles from "./board.module.css";

export function SeedCard({
  standings,
  prizeData,
}: {
  standings: TeamStanding[];
  prizeData: PrizeData;
}) {
  const first = standings[0];
  if (!first) return null;
  const portrait = getLoreForTeam(first.teamName)?.pcbObsidian;
  const qualifiers = standings.slice(
    0,
    seasonRules(prizeData).playoffTeamCount,
  );
  return (
    <Link className={styles.seed} href="/playoffs">
      <div className={styles.bio}>
        <span className="meta bg-ink px-1.5 py-1 font-bold text-paper">
          #1 seed ↗
        </span>
        <strong>{first.teamName}</strong>
        <span className="num text-xs font-bold">
          {first.wins}–{first.losses}
          {first.ties ? `–${first.ties}` : ""} · {first.pointsFor.toFixed(2)} PF
        </span>
        <span className="mt-3 hidden items-center md:flex">
          {qualifiers.map((team) => (
            <EntryMark
              key={team.teamName}
              label={team.teamName}
              logoURL={team.logoURL}
              size="xs"
              className="-mr-1 border-iris"
            />
          ))}
          <span className="meta ml-3 font-bold">Field ↗</span>
        </span>
      </div>
      <div className={styles.film}>
        {portrait ? (
          <img
            className={styles.portrait}
            width={200}
            height={187}
            src="/lore/zach-moire-cutout.png"
            alt=""
          />
        ) : (
          <div className="grid h-full place-items-center">
            <EntryMark
              size="lg"
              label={first.teamName}
              logoURL={first.logoURL}
            />
          </div>
        )}
      </div>
      {portrait && <span className={styles.marker}>American dream</span>}
      <svg
        viewBox="0 0 200 27"
        className={styles.arc}
        fill="none"
        aria-hidden="true"
      >
        <path
          stroke="#343bfe"
          strokeWidth="1.4"
          d="M3 21C43 21 61 3 93 7S152 29 196 10"
        />
        <path stroke="#343bfe" d="M56 2L128 12" />
        <path
          stroke="black"
          fill="#ffdf5b"
          d="M1 19h5v5H1zM90 4h6v6h-6zM193 7h5v5h-5z"
        />
        <circle cx="56" cy="2" r="2" fill="#343bfe" />
        <circle cx="128" cy="12" r="2" fill="#343bfe" />
      </svg>
    </Link>
  );
}

const strip =
  "flex min-h-11 w-full items-center gap-2 px-3 py-2 text-[13px] hover:bg-paper-2";
const label = "meta shrink-0 font-bold text-ink-2";

export function Records({
  prizeData,
  cards,
  loading,
  through,
}: {
  prizeData: PrizeData;
  cards: LongestCard[];
  loading: boolean;
  through?: number;
}) {
  const [selected, select] = useState<string | null>(null);
  const record = prizeData.seasonHighScore;
  const survivor = survivorState(prizeData);
  const latest = prizeData.weeklyHighScores.at(-1);
  const [leader, runner] = prizeData.unluckyTeams;
  const margin = runner
    ? (leader.pointsAgainst - runner.pointsAgainst).toFixed(2)
    : null;
  return (
    <>
      {record && (
        <details className="bg-paper-0">
          <summary className="flex items-center gap-2 p-3">
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center justify-between gap-1">
                <span className={label}>Season high · ${SEASON_PAYOUT}</span>
                <span className="num text-[11px] font-bold">
                  W{record.week}
                </span>
              </span>
              <span className="my-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <strong className="num text-[clamp(31px,8vw,42px)] font-bold leading-tight tracking-[-0.075em]">
                  {record.score.toFixed(2)}
                </strong>
                <span className="flex min-w-0 items-center gap-1.5 text-[13px] font-bold">
                  <EntryMark
                    label={record.teamName}
                    logoURL={record.logoURL}
                    size="xs"
                  />
                  {record.teamName}
                </span>
              </span>
              {record.topPlayers?.length ? (
                <span className="mt-2 grid grid-cols-4 gap-1 border-t border-rule pt-2">
                  {record.topPlayers.slice(0, 4).map((player) => (
                    <span
                      key={player.playerId ?? player.name}
                      className="flex min-w-0 flex-col items-center"
                      title={player.name}
                    >
                      <PlayerMark
                        {...player}
                        headshotURL={player.headshot}
                        size={34}
                      />
                      <span className="mt-0.5 max-w-full truncate text-[10px] font-medium">
                        {player.position === "DEF"
                          ? player.team
                          : player.name.replace(/^([A-Za-z])\S+ /, "$1. ")}
                      </span>
                      <span className="num text-xs font-bold">
                        {player.points.toFixed(1)}
                      </span>
                    </span>
                  ))}
                </span>
              ) : null}
            </span>
          </summary>
          <ReceiptDrawer
            teamOrOwner={record.teamName}
            footer={
              record.topPlayers?.map((p) => p.name).join(" · ") ??
              record.teamName
            }
          />
        </details>
      )}
      {leader && (
        <section className={styles.race}>
          <ScaffoldingNodes />
          <div className="relative flex flex-wrap items-center justify-between gap-1 px-3 pb-1 pt-2.5">
            <h2 className="meta bg-iris font-bold">
              Unlucky · ${UNLUCKY_PAYOUT}
            </h2>
            <span className="num bg-ink px-1.5 py-0.5 text-[10px] text-white">
              Points against{margin && ` · +${margin}`}
            </span>
          </div>
          <div className="relative px-2 pb-1.5">
            {prizeData.unluckyTeams.map((team) => (
              <div key={team.teamName}>
                <button
                  type="button"
                  aria-expanded={selected === team.teamName}
                  onClick={() =>
                    select(selected === team.teamName ? null : team.teamName)
                  }
                  className="flex min-h-9 w-full items-center gap-2 py-1 text-left text-[13px] font-bold hover:bg-white/30"
                >
                  <EntryMark
                    label={team.teamName}
                    logoURL={team.logoURL}
                    size="xs"
                  />
                  <span className="bg-iris px-1">{team.teamName}</span>
                  <span className="num ml-auto bg-iris px-1">
                    {team.pointsAgainst.toFixed(2)}
                  </span>
                </button>
                {selected === team.teamName && (
                  <ReceiptDrawer
                    teamOrOwner={team.teamName}
                    footer={`#${team.rank} points against`}
                  />
                )}
              </div>
            ))}
          </div>
        </section>
      )}
      <div className="divide-y divide-rule bg-paper-0">
        <details>
          <summary className="flex min-h-12 items-center gap-1.5 px-2.5 py-1 hover:bg-paper-2">
            <span className={label}>Longest TDs</span>
            <span className="num ml-auto flex gap-2 text-center text-[11px] font-bold sm:gap-5">
              {cards.length
                ? cards.map((c) => (
                    <span key={c.key}>
                      <span className="block text-[9px] font-medium uppercase text-ink-2">
                        {c.label === "Receiving"
                          ? "Rec"
                          : c.label === "Rushing"
                            ? "Rush"
                            : "Pass"}
                      </span>
                      {c.data.yards}y
                    </span>
                  ))
                : loading
                  ? "…"
                  : "Pending"}
            </span>
          </summary>
          <div className="border-t border-rule px-3 py-2">
            <p className="meta mb-2 text-ink-2">
              ${LONGEST_RUSH_TD_PAYOUT} each
              {through && ` · Through week ${through}`}
            </p>
            {!cards.length && (
              <p className="text-xs">
                {loading
                  ? "Checking starters…"
                  : "No verified leaders available yet."}
              </p>
            )}
            {cards.map(({ key, data, label }) => (
              <div key={key} className="flex items-center gap-2 py-1.5">
                <span className="meta w-16 shrink-0">{label}</span>
                <div className="min-w-0 flex-1 text-[13px] font-bold">
                  {[
                    {
                      player: data.player,
                      owner: data.firstOwner ?? data.fantasy_owner,
                      week: data.week,
                    },
                    ...(data.tied ?? []),
                  ].map((play) => (
                    <div key={play.player + play.week}>
                      {play.player}
                      <span className="block text-xs font-medium text-ink-2">
                        {play.owner} · W{play.week}
                      </span>
                    </div>
                  ))}
                </div>
                <span className="num text-sm font-bold">{data.yards}y</span>
              </div>
            ))}
          </div>
        </details>
        <Link href="/survivor" className={strip}>
          <span className={label}>Survivor · ${SURVIVOR_PAYOUT}</span>
          <strong className="ml-auto">
            {survivor.alive.length === 1
              ? `${survivor.alive[0]} won`
              : survivor.poolExhausted
                ? "Under review"
                : `${survivor.alive.length} left`}
          </strong>{" "}
          ↗
        </Link>
        {latest && (
          <Link href="/weekly" className={strip}>
            <span className={label}>W{latest.week} high</span>
            <strong className="ml-auto">{latest.teamName}</strong>
            <span className="num text-xs">{latest.score.toFixed(2)}</span> ↗
          </Link>
        )}
      </div>
    </>
  );
}

export function Matchups({ week }: { week?: LiveWeek | null }) {
  const [selected, select] = useState<string | null>(null);
  if (!week?.matchups?.length) return null;
  const high = Math.max(
    1,
    ...week.matchups.flatMap((m) => m.teams.map((t) => t.score)),
  );
  return (
    <details className="border border-white/25 bg-obsidian text-paper">
      <summary className="flex min-h-12 items-center gap-3 px-3">
        <span className="meta flex-1 font-bold">Week {week.number} scores</span>
        <span className="flex h-6 w-20 items-end gap-[2px]" aria-hidden="true">
          {week.matchups.flatMap((m) =>
            m.teams.map((t, i) => (
              <span
                key={t.seasonEntryId}
                className={i ? "flex-1 bg-iris" : "ml-0.5 flex-1 bg-butter"}
                style={{ height: Math.max(8, (t.score / high) * 100) + "%" }}
              />
            )),
          )}
        </span>
      </summary>
      <div className="grid gap-2 p-2 sm:grid-cols-2">
        {week.matchups.map((match) => (
          <div key={match.id} className="min-w-0 bg-paper-0 text-ink">
            {match.teams.map((team) => (
              <button
                key={team.seasonEntryId}
                type="button"
                aria-expanded={selected === team.teamName}
                onClick={() =>
                  select(selected === team.teamName ? null : team.teamName)
                }
                className={strip}
              >
                <EntryMark
                  label={team.teamName}
                  logoURL={team.logoURL}
                  size="xs"
                />
                <span className="text-left">{team.teamName}</span>
                <strong className="num ml-auto">{team.score.toFixed(2)}</strong>
              </button>
            ))}
            {match.teams.some((t) => t.teamName === selected) && (
              <ReceiptDrawer teamOrOwner={selected} />
            )}
          </div>
        ))}
      </div>
    </details>
  );
}

export function Ticket() {
  const stub = SGP_VOID_STUB;
  return (
    <details className={styles.ticket}>
      <summary className="flex items-center justify-between gap-2 px-4 py-2.5 font-mono text-[10px]">
        <span>
          <strong className="block">FANDUEL / {stub.id}</strong>
          <s>{stub.crossedLeg}</s>{" "}
          <b className="text-danger-ink">{stub.marginNote}</b>
        </span>
        <span className="rotate-6 border-2 border-danger-ink px-1 font-bold text-danger-ink">
          {stub.status}
        </span>
      </summary>
      <ReceiptDrawer
        headerLabel={`${stub.wager} → ${stub.payout}`}
        receipts={[...stub.receipts]}
      />
    </details>
  );
}
