"use client";

import { useState } from "react";
import { EntryMark, PlayerMark } from "@/components/common/entry-mark";
import { ScaffoldingNodes } from "@/components/common/lore-bits";
import { ReceiptDrawer } from "@/components/common/receipt-drawer";
import { getLoreForTeam } from "@/data/league-lore";
import {
  SEASON_PAYOUT,
  UNLUCKY_PAYOUT,
  getTeamLogo,
  type LongestCard,
} from "@/lib/prize-calculations";
import { regularSeasonComplete } from "@/lib/payout-model";
import type { PrizeData } from "@/types/prizes";
import { cn } from "@/lib/utils";

/**
 * Compact Season High module: clean bone card (zero yellow gradient, zero LEADING
 * tag), crisp JetBrains Mono total, and ONE horizontal row of 4 circular real
 * NFL player headshots with points underneath.
 */
export function SeasonHighModule({
  prizeData,
  className,
}: {
  prizeData: PrizeData;
  className?: string;
}) {
  const [showReceipt, setShowReceipt] = useState(false);
  const record = prizeData.seasonHighScore;
  const lore = getLoreForTeam(record?.teamName);

  return (
    <section
      className={cn(
        "module relative min-w-0 cursor-pointer bg-paper-0",
        className,
      )}
      onClick={() => record && setShowReceipt((prev) => !prev)}
    >
      <ScaffoldingNodes />
      <div className="p-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="meta font-bold text-ink-2">
              SEASON HIGH // ${SEASON_PAYOUT}
              {record?.week ? ` · WK ${record.week}` : ""}
            </p>
            <p className="num mt-0.5 text-[25px] font-bold leading-none tracking-[-0.04em] text-ink">
              {record ? record.score.toFixed(2) : "—"}
            </p>
          </div>

          {record ? (
            <div className="min-w-0 text-right">
              <div className="inline-flex max-w-full items-center gap-1.5">
                <EntryMark
                  logoURL={record.logoURL}
                  label={record.teamName}
                  size="xs"
                />
                <span className="truncate text-[11.5px] font-bold text-ink">
                  {record.teamName}
                </span>
              </div>
              {lore ? (
                <p className="meta text-[8.5px] text-ink-3">{lore.ownerName}</p>
              ) : null}
            </div>
          ) : null}
        </div>

        {record?.topPlayers?.length ? (
          <div className="mt-2.5 grid grid-cols-4 gap-1.5 border-t border-rule pt-2">
            {record.topPlayers.slice(0, 4).map((player, index) => (
              <div
                key={`${player.name}-${player.position}-${index}`}
                className="flex min-w-0 flex-col items-center text-center"
              >
                <PlayerMark
                  playerId={player.playerId}
                  name={player.name}
                  position={player.position}
                  team={player.team}
                  headshotURL={player.headshot}
                  size={34}
                />
                <span className="num mt-1 w-full truncate text-[8.5px] text-ink-2">
                  {shortPlayerName(player.name)}
                </span>
                <span className="num text-[10.5px] font-bold text-ink">
                  {player.points.toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 border-t border-rule pt-2 text-xs text-ink-2">
            No season high recorded yet.
          </p>
        )}
      </div>

      {showReceipt && record ? (
        <ReceiptDrawer
          teamOrOwner={record.teamName}
          footer={`${record.score.toFixed(2)} pts in Week ${record.week ?? "—"}`}
        />
      ) : null}
    </section>
  );
}

const shortPlayerName = (name: string) => {
  const parts = name.trim().split(/\s+/);
  if (parts.length <= 1) return name;
  if (parts[0].length <= 3 && parts.length === 2) return name;
  return `${parts[0][0]}. ${parts.slice(1).join(" ")}`;
};

/**
 * Unlucky PA race styled as an off-register print slip (flattened cleanly in SIGNAL ONLY).
 */
export function UnluckyModule({
  prizeData,
  className,
}: {
  prizeData: PrizeData;
  className?: string;
}) {
  const [inspectedTeam, setInspectedTeam] = useState<string | null>(null);
  const rows = prizeData.unluckyTeams;
  const settled = regularSeasonComplete(prizeData);

  return (
    <section
      className={cn(
        "unlucky-shift relative min-w-0 border border-ink bg-paper-0 p-2.5 shadow-[2px_2px_0_rgba(201,42,42,0.48),-1.5px_-1px_0_rgba(13,153,255,0.42)] -rotate-[0.35deg] transition-transform",
        className,
      )}
    >
      <div className="mb-1.5 flex items-baseline justify-between border-b border-rule pb-1">
        <h2 className="meta font-bold text-danger-ink">
          ERROR CARD // UNLUCKY (${UNLUCKY_PAYOUT})
        </h2>
        <span className="meta text-[8.5px] text-ink-2">
          {settled ? "FINAL PA" : "PA RACE · TAP QUOTE"}
        </span>
      </div>

      {rows.length ? (
        <div className="divide-y divide-rule-2">
          {rows.map((team) => {
            const open = inspectedTeam === team.teamName;
            return (
              <div key={team.rank}>
                <button
                  type="button"
                  onClick={() =>
                    setInspectedTeam(open ? null : team.teamName)
                  }
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-2 px-1 py-1.5 text-left transition-colors hover:bg-paper-2",
                    open && "bg-paper-2",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span className="num w-4 shrink-0 text-[10px] text-ink-3">
                      {team.rank}.
                    </span>
                    <EntryMark
                      logoURL={team.logoURL}
                      label={team.teamName}
                      size="xs"
                    />
                    <span className="truncate text-[11.5px] font-semibold text-ink">
                      {team.teamName}
                    </span>
                  </span>
                  <span className="num shrink-0 text-[11.5px] font-bold text-ink">
                    {team.pointsAgainst.toFixed(2)}
                  </span>
                </button>
                {open ? (
                  <ReceiptDrawer
                    teamOrOwner={team.teamName}
                    footer={`${team.pointsAgainst.toFixed(2)} PA · Rank #${team.rank}`}
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="py-3 text-xs text-ink-2">No points-against data yet.</p>
      )}

      <div className="mt-1.5 flex items-center justify-between border-t border-dashed border-rule-2 pt-1 font-mono text-[8.5px] text-ink-3">
        <span>BUSTED ($10): UNCLAIMED</span>
        <span>arrests: 0</span>
      </div>
    </section>
  );
}

const LONGEST_LABELS: Record<string, string> = {
  longest_started_rushing_td: "RUSH",
  longest_started_receiving_td: "REC",
  longest_started_passing_td: "PASS",
};

/**
 * Collapses the old 3 stacked 400px empty/unavailable TD boxes into ONE compact
 * accordion bar. When live TD cards exist, shows all 3 cleanly inside a single row.
 */
export function LongestTDsStrip({
  cards,
  prizeData,
  loading,
  unavailable,
}: {
  cards: LongestCard[];
  prizeData: PrizeData;
  loading: boolean;
  unavailable: boolean;
}) {
  const [open, setOpen] = useState(cards.length > 0);
  const isOpen = open || cards.length > 0;

  return (
    <section className="module min-w-0 bg-paper-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-2 text-left hover:bg-paper-2"
      >
        <span className="meta font-bold text-ink">LONGEST TDs · $45</span>
        <span className="num truncate text-[9.5px] text-ink-2">
          {cards.length > 0
            ? cards.map((c) => `${c.data.yards}y`).join(" · ")
            : loading
              ? "SYNCING..."
              : unavailable
                ? "3× $15 · THRU WK 17 ▸"
                : "3× $15 · OPEN ▸"}
        </span>
      </button>

      {isOpen ? (
        <div className="border-t border-rule px-2.5 py-2">
          {cards.length > 0 ? (
            <div className="grid gap-1.5 sm:grid-cols-3">
              {cards.map((card) => (
                <div
                  key={card.key}
                  className="border border-rule bg-paper px-2 py-1.5"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="meta text-[8px] text-ink-3">
                      {LONGEST_LABELS[card.key] ?? card.label} · $15
                    </span>
                    <span className="num text-sm font-bold text-ink">
                      {card.data.yards}y
                    </span>
                  </div>
                  <p className="truncate text-[11px] font-semibold text-ink">
                    {card.data.player}
                  </p>
                  {card.data.fantasy_owner ? (
                    <div className="mt-1 flex items-center gap-1">
                      <EntryMark
                        logoURL={getTeamLogo(prizeData, card.data.fantasy_owner)}
                        label={card.data.fantasy_owner}
                        size="xs"
                      />
                      <span className="truncate text-[10px] text-ink-2">
                        {card.data.fantasy_owner} · W{card.data.week}
                      </span>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <p className="num text-[10px] leading-snug text-ink-2">
              {unavailable
                ? "Sleeper 2026 play-by-play TD feed not yet connected ($15 each for Rush, Rec, Pass thru Week 17)."
                : "No qualifying started touchdown logged yet."}
            </p>
          )}
        </div>
      ) : null}
    </section>
  );
}
