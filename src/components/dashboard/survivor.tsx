"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { EntryMark } from "@/components/common/entry-mark";
import { ReceiptDrawer } from "@/components/common/receipt-drawer";
import { getLoreForTeam } from "@/data/league-lore";
import { SURVIVOR_PAYOUT, getTeamLogo } from "@/lib/prize-calculations";
import { survivorState } from "@/lib/payout-model";
import type { PrizeData } from "@/types/prizes";
import { cn } from "@/lib/utils";

/**
 * Full-page Survivor elimination ladder (/survivor) with inline group-chat receipt on tap.
 */
export function SurvivorLadder({ prizeData }: { prizeData: PrizeData }) {
  const [inspectedTeam, setInspectedTeam] = useState<string | null>(null);
  const { eliminations, fieldSize } = survivorState(prizeData);
  const ordered = eliminations.map((elimination, index) => ({
    elimination,
    remaining: Math.max(0, fieldSize - (index + 1)),
  }));
  const rows = [...ordered].reverse();

  if (rows.length === 0) {
    return (
      <p className="px-3 py-6 text-center text-sm text-ink-2">
        Nobody is out yet.
      </p>
    );
  }

  return (
    <table className="w-full table-fixed border-collapse text-left">
      <caption className="sr-only">
        Weekly eliminations and how many teams were left.
      </caption>
      <thead>
        <tr className="border-b border-rule">
          <th
            scope="col"
            className="meta w-[42px] py-1.5 pl-2.5 pr-1 text-[8.5px] text-ink-3 sm:w-[56px]"
          >
            Wk
          </th>
          <th scope="col" className="meta px-1.5 py-1.5 text-[8.5px] text-ink-3">
            Knocked out
          </th>
          <th
            scope="col"
            className="meta w-[64px] px-1.5 py-1.5 text-right text-[8.5px] text-ink-3 sm:w-[82px]"
          >
            Score
          </th>
          <th
            scope="col"
            className="meta w-[38px] py-1.5 pl-1 pr-2.5 text-right text-[8.5px] text-ink-3 sm:w-[52px]"
          >
            Left
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ elimination, remaining }) => {
          const open = inspectedTeam === elimination.teamName;
          return (
            <Fragment key={elimination.week}>
              <tr
                onClick={() =>
                  setInspectedTeam(open ? null : elimination.teamName)
                }
                className={cn(
                  "cursor-pointer border-b border-rule-2 last:border-b-0 hover:bg-paper-2",
                  open && "bg-paper-2 shadow-[inset_2.5px_0_0_var(--color-vec)]",
                )}
              >
                <td className="num whitespace-nowrap py-1.5 pl-2.5 pr-1 text-xs text-ink-3">
                  W{String(elimination.week).padStart(2, "0")}
                </td>
                <td className="min-w-0 px-1.5 py-1.5">
                  <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                    <EntryMark
                      logoURL={elimination.logoURL}
                      label={elimination.teamName}
                      size="xs"
                      className="opacity-65"
                    />
                    <span className="min-w-0 flex-1 truncate text-[12px] text-ink-2 line-through decoration-danger-ink/50">
                      {elimination.teamName}
                    </span>
                  </div>
                </td>
                <td className="num whitespace-nowrap px-1.5 py-1.5 text-right text-[12.5px]">
                  {elimination.score.toFixed(2)}
                </td>
                <td className="num whitespace-nowrap py-1.5 pl-1 pr-2.5 text-right text-[12px] font-bold">
                  {remaining}
                </td>
              </tr>
              {open ? (
                <tr>
                  <td colSpan={4} className="p-0">
                    <ReceiptDrawer
                      teamOrOwner={elimination.teamName}
                      footer={`Eliminated W${elimination.week} · ${elimination.score.toFixed(2)} pts`}
                    />
                  </td>
                </tr>
              ) : null}
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
}

/** Field-strength strip: one crisp pip per entrant. */
export function FieldStrength({
  fieldSize,
  remaining,
}: {
  fieldSize: number;
  remaining: number;
}) {
  return (
    <span
      aria-hidden="true"
      className="flex flex-wrap items-center gap-[3px]"
    >
      {Array.from({ length: fieldSize }, (_, index) => (
        <span
          key={index}
          className={cn(
            "h-3.5 w-2 border",
            index < remaining
              ? "border-gold bg-gold"
              : "border-white/20 bg-white/5",
          )}
        />
      ))}
    </span>
  );
}

/**
 * Compact 1-line collapsed Survivor strip for Home (/) with progressive disclosure.
 * Strictly stays on ONE horizontal line even on 390px mobile.
 */
export function SurvivorModule({
  prizeData,
  className,
}: {
  prizeData: PrizeData;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const state = survivorState(prizeData);
  const remaining = state.alive.length;
  const settledWinner =
    remaining === 1
      ? state.alive[0]
      : state.poolExhausted && state.finalEntrant
        ? state.finalEntrant.teamName
        : null;
  const winnerLore = getLoreForTeam(settledWinner);

  return (
    <section
      className={cn(
        "border border-ink bg-obsidian text-paper",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-2 text-left font-mono text-[10px]"
      >
        <span className="flex min-w-0 items-center gap-1.5 whitespace-nowrap overflow-hidden">
          <span className="shrink-0 font-bold text-[#e6c675]">
            SURVIVOR · ${SURVIVOR_PAYOUT}
          </span>
          {settledWinner ? (
            <>
              <span className="shrink-0 font-bold text-paper">
                {settledWinner}
              </span>
              {winnerLore?.bearsChip ? (
                <span className="lore-inline shrink-0 border border-white/25 bg-white/10 px-1 py-px text-[8px] text-paper/85">
                  [Chicago Bears ×]
                </span>
              ) : null}
            </>
          ) : (
            <span className="shrink-0 font-bold text-paper">
              {remaining}/{state.fieldSize} alive
            </span>
          )}
        </span>

        <span className="shrink-0 whitespace-nowrap text-paper/75">
          {state.eliminations.length} KOs {open ? "▾" : "▸"}
        </span>
      </button>

      {open ? (
        <div className="border-t border-white/15 px-2.5 py-2 font-mono text-[9px]">
          {remaining > 1 ? (
            <div className="mb-2 flex flex-wrap items-center gap-1">
              {state.alive.map((team) => (
                <span
                  key={team}
                  className="inline-flex items-center gap-1 border border-white/20 bg-white/5 px-1.5 py-0.5 text-[9px] text-paper"
                >
                  <EntryMark
                    logoURL={getTeamLogo(prizeData, team)}
                    label={team}
                    size="xs"
                  />
                  {team}
                </span>
              ))}
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-1">
            {[...state.eliminations].reverse().map((entry) => (
              <div
                key={entry.week}
                className="flex items-center justify-between gap-1 border border-white/10 bg-white/5 px-1.5 py-1"
              >
                <span className="min-w-0 truncate text-paper/80">
                  <span className="text-paper/50">W{entry.week}</span>{" "}
                  <span className="line-through">{entry.teamName}</span>
                </span>
                <span className="shrink-0 text-paper">
                  {entry.score.toFixed(1)}
                </span>
              </div>
            ))}
          </div>

          {settledWinner ? (
            <ReceiptDrawer
              teamOrOwner={settledWinner}
              className="mt-2 border border-ink"
              footer={
                <div className="flex items-center justify-between gap-2">
                  <span>
                    {remaining === 1
                      ? `${settledWinner} outlasted ${state.fieldSize - 1} teams ($${SURVIVOR_PAYOUT} won).`
                      : `Final entrant eliminated W${state.finalEntrant?.week}.`}
                  </span>
                  <Link
                    href="/survivor"
                    className="font-bold text-ink underline"
                  >
                    Full log →
                  </Link>
                </div>
              }
            />
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
