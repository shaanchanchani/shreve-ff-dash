/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { EntryMark } from "@/components/common/entry-mark";
import { MillerCanSprite, ScaffoldingNodes } from "@/components/common/lore-bits";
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

/**
 * Status-as-Material 14-team standings table:
 * - #1 Clinched Bye renders on matte obsidian PCB surface + dithered cutout
 * - #2..#5 Contenders render clean with bold left ink rule
 * - #6..#8 Bubble teams sit inside dashed vector wireframe cages with corner handles
 * - #9..#13 Eliminated fade across CRT scanlines
 * - #14 dissolves into alpha checkerboard + cropped iMessage shard
 * In SIGNAL ONLY mode, all material textures collapse cleanly with 0px CLS.
 */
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
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between border border-ink bg-paper-0 px-2.5 py-1.5 font-mono text-[10px]">
        <span className="font-bold text-ink">
          STANDINGS // TOP {playoffTeams} MAKE IT · {byeCount} BYES
        </span>
        <span className="text-ink-2">
          {complete ? "FINAL" : "SIMS LIVE · TAP ROW"}
        </span>
      </div>

      <div className="space-y-1">
        {standings.map((entry, index) => {
          const rank = index + 1;
          const lore = getLoreForTeam(entry.teamName);
          const open = inspectedTeam === entry.teamName;
          const cond = conditionalByTeam?.[entry.teamName];
          const pickedCond = condSelection[entry.teamName];

          const rawPo = pickedCond && cond
            ? cond[pickedCond].po / 100
            : playedState
              ? playedState.qualified.has(entry.teamName)
                ? 1
                : 0
              : entry.playoffOdds ?? 0;
          const rawBye = pickedCond && cond
            ? cond[pickedCond].bye / 100
            : playedState
              ? playedState.byes.has(entry.teamName)
                ? 1
                : 0
              : entry.byeOdds ?? 0;

          const poPct = Math.max(0, Math.min(100, rawPo * 100));
          const byePct = Math.max(0, Math.min(100, rawBye * 100));
          const poOnlyPct = Math.max(0, poPct - byePct);

          const isTopObsidian = rank === 1;
          const isContender = rank >= 2 && rank <= 5;
          const isBubble = rank >= 6 && rank <= 8;
          const isElimScan = rank >= 9 && rank <= standings.length - 1;
          const isVoidBottom = rank === standings.length;

          const poLabel = playedState
            ? playedState.byes.has(entry.teamName)
              ? "BYE"
              : playedState.qualified.has(entry.teamName)
                ? "IN"
                : "OUT"
            : poPct <= 0.01
              ? "0%"
              : poPct < 1
                ? "<1%"
                : `${Math.round(poPct)}%`;

          const hasCondChips = Boolean(cond && rank >= 2 && rank <= 8);
          const statusText = isTopObsidian
            ? "CLINCHED #1"
            : playedState
              ? playedState.qualified.has(entry.teamName)
                ? "QUALIFIED"
                : "OUT"
              : "ELIMINATED";

          return (
            <div key={entry.teamName}>
              <div
                className={cn(
                  "relative border transition-colors",
                  isTopObsidian
                    ? "pcb-obsidian border-ink"
                    : isVoidBottom
                      ? "alpha-board-soft border-ink"
                      : "bg-paper-0",
                  isContender && "border-rule border-l-[3px] border-l-ink",
                  isBubble && "wire-cage border-dashed border-vec",
                  isElimScan && "scanlines border-rule",
                  open && "ring-1 ring-vec",
                )}
              >
                {isBubble ? <ScaffoldingNodes /> : null}

                <div className="relative grid grid-cols-[minmax(0,1fr)_58px] items-center gap-x-2 gap-y-1 px-2 py-1.5 sm:grid-cols-[minmax(0,1.4fr)_auto_86px]">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() =>
                      setInspectedTeam(open ? null : entry.teamName)
                    }
                    className="flex min-w-0 cursor-pointer items-center gap-1.5 text-left sm:gap-2"
                  >
                    <span
                      className={cn(
                        "num w-6 shrink-0 text-[11px] font-bold sm:w-7",
                        isTopObsidian
                          ? "pcb-ink text-[#e6c675]"
                          : "text-ink-2",
                      )}
                    >
                      #{rank}
                    </span>

                    <EntryMark
                      logoURL={entry.logoURL}
                      label={entry.teamName}
                      size="xs"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <span
                          className={cn(
                            "truncate text-[12px] font-bold leading-tight",
                            isTopObsidian ? "pcb-ink text-paper" : "text-ink",
                          )}
                        >
                          {entry.teamName}
                        </span>
                        <span
                          className={cn(
                            "num shrink-0 text-[10px]",
                            isTopObsidian
                              ? "pcb-muted text-paper/80"
                              : "text-ink-2",
                          )}
                        >
                          {entry.wins}–{entry.losses}
                          {entry.ties ? `–${entry.ties}` : ""}
                        </span>
                        {lore?.millerSpot === "playoff" ? (
                          <MillerCanSprite />
                        ) : null}
                      </div>

                      <div
                        className={cn(
                          "num mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[8.5px]",
                          isTopObsidian
                            ? "pcb-muted text-paper/80"
                            : "text-ink-2",
                        )}
                      >
                        <span>{entry.pointsFor.toFixed(0)} PF</span>
                        {!hasCondChips ? (
                          <span
                            className={cn(
                              "meta text-[7.5px] sm:hidden",
                              isTopObsidian
                                ? "pcb-muted text-[#e6c675]"
                                : "text-ink-3",
                            )}
                          >
                            · {statusText}
                          </span>
                        ) : null}
                        {lore?.bearsChip ? (
                          <span className="lore-inline border border-rule bg-paper-2 px-1 text-[8px] text-ink-2">
                            [Chicago Bears ×]
                          </span>
                        ) : null}
                        {lore?.fractureBadge ? (
                          <span className="lore-inline border border-danger-ink bg-danger-ink/10 px-1 font-semibold text-danger-ink">
                            {lore.fractureBadge}
                          </span>
                        ) : null}
                        {lore?.redactedTrail ? (
                          <span className="lore-inline text-ink-3">
                            [REDACTED]
                          </span>
                        ) : null}
                        {lore?.draftNote ? (
                          <span className="lore-inline text-signal-ink">
                            {lore.draftNote}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    {/* Desktop #1 cutout sits inline in open space with zero overlap on CLINCHED #1 */}
                    {isTopObsidian ? (
                      <img
                        src="/lore/zach-dither-bust.png"
                        alt="Zach dither bust"
                        width={32}
                        height={32}
                        decoding="async"
                        className="lore-inline ml-auto mr-1 hidden h-8 w-8 shrink-0 object-contain opacity-95 sm:block"
                      />
                    ) : null}
                  </button>

                  {/* Col 2 (desktop) / Row 2 (mobile): W14 conditional simulator pills or Joe bubble */}
                  {hasCondChips && cond ? (
                    <div className="col-span-2 flex flex-wrap items-center gap-1 pl-[30px] sm:col-span-1 sm:pl-0">
                      <span className="meta mr-0.5 text-[7.5px] text-ink-3">
                        {pickedCond ? "W14 SIM:" : "W14:"}
                      </span>
                      {(["twoZero", "oneOne", "zeroTwo"] as CondKey[]).map(
                        (k) => {
                          const active = pickedCond === k;
                          const label =
                            k === "twoZero"
                              ? "2–0"
                              : k === "oneOne"
                                ? "1–1"
                                : "0–2";
                          return (
                            <button
                              key={k}
                              type="button"
                              aria-pressed={active}
                              title={`Simulate Week 14 ${label} record (tap again to reset)`}
                              onClick={() => {
                                setCondSelection((prev) => {
                                  const next = { ...prev };
                                  if (prev[entry.teamName] === k) {
                                    delete next[entry.teamName];
                                  } else {
                                    next[entry.teamName] = k;
                                  }
                                  return next;
                                });
                              }}
                              className={cn(
                                "num cursor-pointer border px-1.5 py-0.5 text-[8px] font-semibold leading-none transition-colors",
                                active
                                  ? "border-vec bg-vec text-white"
                                  : "border-rule bg-paper text-ink hover:border-ink",
                              )}
                            >
                              {label}
                            </button>
                          );
                        },
                      )}
                    </div>
                  ) : isVoidBottom ? (
                    <div className="col-span-2 flex items-center justify-end gap-2 pl-[30px] sm:col-span-1 sm:pl-0">
                      <span className="meta hidden text-[8px] text-ink-3 sm:inline">
                        {statusText}
                      </span>
                      <img
                        src="/lore/joe-reach-bubble.png"
                        alt="Had to reach a lik"
                        width={88}
                        height={22}
                        decoding="async"
                        className="lore-inline pointer-events-none h-[22px] w-auto sm:h-[24px]"
                      />
                    </div>
                  ) : (
                    <span
                      className={cn(
                        "meta hidden text-[8px] sm:block",
                        isTopObsidian
                          ? "pcb-muted text-[#e6c675]"
                          : "text-ink-3",
                      )}
                    >
                      {statusText}
                    </span>
                  )}

                  {/* Row 1 right column: Playoff % + dual-segment Bye/PO bar */}
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() =>
                      setInspectedTeam(open ? null : entry.teamName)
                    }
                    className="col-start-2 row-start-1 cursor-pointer self-center text-right sm:col-start-3 sm:row-start-1"
                  >
                    <div
                      className={cn(
                        "num text-[10.5px] font-bold leading-none",
                        isTopObsidian ? "pcb-ink text-paper" : "text-ink",
                      )}
                    >
                      {poLabel}
                    </div>
                    <div className="pcb-bar-track mt-1 flex h-1 w-full border border-rule bg-paper-2">
                      <div
                        className="h-full bg-gold"
                        style={{ width: `${byePct}%` }}
                      />
                      <div
                        className={cn(
                          "pcb-bar-fill h-full",
                          isTopObsidian ? "bg-paper" : "bg-ink",
                        )}
                        style={{ width: `${poOnlyPct}%` }}
                      />
                    </div>
                  </button>
                </div>

                {open ? (
                  <ReceiptDrawer
                    teamOrOwner={entry.teamName}
                    footer={`${entry.wins}–${entry.losses} · ${entry.pointsFor.toFixed(2)} PF · Bye ${Math.round(byePct)}% · Playoff ${Math.round(poPct)}%`}
                  />
                ) : null}
              </div>

              {rank === playoffTeams ? (
                <div className="my-1 flex items-center justify-between border-y border-dashed border-danger-ink px-2 py-0.5 font-mono text-[8.5px] tracking-[0.04em] text-danger-ink">
                  <span>── TOP {playoffTeams} PLAYOFF CUTLINE ──</span>
                  <span>PF TIEBREAK</span>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Unmistakable registration crosshair footnote */}
      <div className="scaffold-el flex items-center gap-1.5 border border-rule bg-paper px-2 py-1 font-mono text-[8.5px] text-ink-2">
        <svg
          width="10"
          height="10"
          viewBox="0 0 10 10"
          aria-hidden="true"
          className="shrink-0"
        >
          <line x1="5" y1="0" x2="5" y2="10" stroke="currentColor" />
          <line x1="0" y1="5" x2="10" y2="5" stroke="currentColor" />
          <circle
            cx="5"
            cy="5"
            r="2.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.9"
          />
        </svg>
        <span>
          n={standings.length - 1} (&lt;30) · clt: unverified · top{" "}
          {playoffTeams} advance · median active
        </span>
      </div>
    </div>
  );
}
