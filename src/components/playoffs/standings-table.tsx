/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { EntryMark } from "@/components/common/entry-mark";
import {
  MillerCanSprite,
  ScaffoldingNodes,
} from "@/components/common/lore-bits";
import { ReceiptDrawer } from "@/components/common/receipt-drawer";
import { getLoreForTeam } from "@/data/league-lore";
import type { TeamStanding } from "@/types/prizes";
import { cn } from "@/lib/utils";

export type PlayedState = {
  byes: Set<string>;
  qualified: Set<string>;
};

export type ConditionalOddsMap = Record<
  string,
  {
    twoZero: { po: number; bye: number };
    oneOne: { po: number; bye: number };
    zeroTwo: { po: number; bye: number };
  }
>;

type CondKey = "twoZero" | "oneOne" | "zeroTwo";

function percent(value: number) {
  if (value > 0 && value < 1) return "<1%";
  if (value < 100 && value > 99) return ">99%";
  return Number(value.toFixed(1)) + "%";
}

export function StandingsTable({
  standings,
  playedState,
  playoffTeams,
  byeCount,
  complete,
  conditionalByTeam,
  className,
}: {
  standings: TeamStanding[];
  playedState: PlayedState | null;
  playoffTeams: number;
  byeCount: number;
  complete: boolean;
  conditionalByTeam?: ConditionalOddsMap;
  className?: string;
}) {
  const [inspectedTeam, setInspectedTeam] = useState<string | null>(null);
  const [condSelection, setCondSelection] = useState<Record<string, CondKey>>(
    {},
  );

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="meta flex items-center justify-between gap-2 px-1 py-1 text-paper">
        <h2 className="font-bold">Standings</h2>
        <span>
          {complete
            ? "Final seeds"
            : conditionalByTeam
              ? "W14 pregame odds"
              : "By record"}
        </span>
      </div>
      {standings.map((entry, index) => {
        const rank = index + 1;
        const lore = getLoreForTeam(entry.teamName);
        const open = inspectedTeam === entry.teamName;
        const cond = conditionalByTeam?.[entry.teamName];
        const picked = condSelection[entry.teamName];
        const scenario = picked && cond ? cond[picked] : undefined;
        const bye = playedState
          ? playedState.byes.has(entry.teamName)
          : rank <= byeCount;
        const qualified = playedState
          ? playedState.qualified.has(entry.teamName)
          : rank <= playoffTeams;
        const final = complete || !!playedState;
        const poPct =
          scenario?.po ?? (cond ? (entry.playoffOdds ?? 0) * 100 : undefined);
        const byePct =
          scenario?.bye ?? (cond ? (entry.byeOdds ?? 0) * 100 : undefined);
        const odds = final
          ? bye
            ? "Bye"
            : qualified
              ? "In"
              : "Out"
          : poPct == null
            ? null
            : percent(poPct);
        const out = final ? !qualified : !!cond && entry.playoffOdds === 0;
        const bubble =
          !final && !!cond && !!entry.playoffOdds && entry.playoffOdds < 1;
        const top = rank === 1;
        const last = out && rank === standings.length;
        const showChoices =
          cond && !final && !out && (bubble || (entry.byeOdds ?? 0) < 1);
        return (
          <div key={entry.seasonEntryId ?? entry.teamName}>
            <div
              className={cn(
                "relative",
                top
                  ? "pcb-obsidian border border-white/25"
                  : bubble
                    ? "data-grid border border-dashed border-vec"
                    : last
                      ? "void-plate"
                      : out
                        ? "scanlines bg-paper-2"
                        : "bg-paper-0",
                open && "ring-1 ring-butter",
              )}
            >
              {bubble && <ScaffoldingNodes />}
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setInspectedTeam(open ? null : entry.teamName)}
                className={cn(
                  "grid min-h-12 w-full grid-cols-[22px_24px_minmax(0,1fr)_auto] items-center gap-2 px-2 py-1.5 text-left hover:brightness-95 sm:gap-4 sm:px-4",
                  top && "py-3",
                )}
              >
                <span
                  className={cn(
                    "num text-center text-xs font-bold",
                    top
                      ? "text-butter"
                      : last
                        ? "bg-paper"
                        : bubble && "bg-iris",
                  )}
                >
                  {rank}
                </span>
                <EntryMark logoURL={entry.logoURL} label={entry.teamName} />
                <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                  <span
                    className={cn(
                      "min-w-0 py-0.5 sm:min-w-44",
                      last ? "bg-paper px-1" : bubble && "bg-iris px-1",
                    )}
                  >
                    <span
                      className={cn(
                        "block font-bold leading-tight [overflow-wrap:anywhere]",
                        top ? "text-xl" : "text-[13px]",
                      )}
                    >
                      {entry.teamName}
                    </span>
                    <span
                      className={cn(
                        "num block text-[10px] sm:text-xs",
                        top ? "text-paper/85" : "text-ink-2",
                      )}
                    >
                      {entry.wins}–{entry.losses}
                      {entry.ties ? `–${entry.ties}` : ""} ·{" "}
                      {entry.pointsFor.toFixed(2)} PF
                    </span>
                  </span>
                  {lore?.millerSpot === "playoff" && <MillerCanSprite />}
                  {lore?.bearsChip && (
                    <span className="num bg-ink px-1 text-[10px] text-paper">
                      Chicago Bears ×
                    </span>
                  )}
                  {lore?.fractureBadge && (
                    <span className="num bg-ink px-1 text-[10px] text-butter">
                      {lore.fractureBadge}
                    </span>
                  )}
                  {lore?.draftNote && (
                    <span className="num bg-paper px-1 text-[10px]">
                      {lore.draftNote}
                    </span>
                  )}
                  {last && lore?.checkerboardVoid && (
                    <img
                      src="/lore/joe-reach-bubble.png"
                      alt=""
                      width={88}
                      height={22}
                    />
                  )}
                  {top && lore?.pcbObsidian && (
                    <img
                      src="/lore/zach-moire-cutout.png"
                      alt=""
                      width={58}
                      height={54}
                      className="ml-auto hidden h-14 w-auto sm:block"
                    />
                  )}
                </span>
                <span
                  className={cn(
                    "num min-w-12 py-1 text-right text-[13px] font-bold",
                    last ? "bg-paper px-1" : bubble && "bg-iris px-1",
                  )}
                >
                  {scenario && <span className="block text-[10px]">Sim</span>}
                  {odds ?? (rank <= playoffTeams ? "Above cut" : "Below cut")}
                  {!final && !!byePct && (
                    <span className="block text-[10px] font-normal">
                      Bye {percent(byePct)}
                    </span>
                  )}
                  {!final && poPct != null && (
                    <span className="mt-1 flex h-1.5 w-full bg-black/15">
                      <span
                        className={top ? "bg-butter" : "bg-ink"}
                        style={{ width: poPct + "%" }}
                      />
                    </span>
                  )}
                </span>
              </button>
              {open && (
                <>
                  {showChoices && (
                    <div className="flex flex-wrap items-center gap-1 bg-paper px-3 py-2">
                      <span className="meta mr-auto">Week 14 result</span>
                      {(["twoZero", "oneOne", "zeroTwo"] as CondKey[]).map(
                        (key, i) => (
                          <button
                            key={key}
                            type="button"
                            aria-pressed={picked === key}
                            className="num min-h-10 min-w-11 border border-rule px-2 text-xs font-bold aria-pressed:bg-ink aria-pressed:text-paper"
                            onClick={() =>
                              setCondSelection((prev) => {
                                const next = { ...prev };
                                if (prev[entry.teamName] === key)
                                  delete next[entry.teamName];
                                else next[entry.teamName] = key;
                                return next;
                              })
                            }
                          >
                            {["2–0", "1–1", "0–2"][i]}
                          </button>
                        ),
                      )}
                    </div>
                  )}
                  <ReceiptDrawer teamOrOwner={entry.teamName} />
                </>
              )}
            </div>
            {rank === playoffTeams && rank < standings.length && (
              <div className="meta my-2 flex items-center gap-2 font-bold text-butter">
                Playoff cut <span className="flex-1 border-t border-dashed" />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
