"use client";

import { Fragment, useState } from "react";
import { EntryMark } from "@/components/common/entry-mark";
import { ReceiptDrawer } from "@/components/common/receipt-drawer";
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
          <th
            scope="col"
            className="meta px-1.5 py-1.5 text-[8.5px] text-ink-3"
          >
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
                  open &&
                    "bg-paper-2 shadow-[inset_2.5px_0_0_var(--color-vec)]",
                )}
              >
                <td className="num whitespace-nowrap py-1.5 pl-2.5 pr-1 text-xs text-ink-3">
                  W{String(elimination.week).padStart(2, "0")}
                </td>
                <td className="min-w-0 px-1.5 py-1.5">
                  <button
                    type="button"
                    aria-expanded={open}
                    className="flex min-h-7 w-full min-w-0 items-center text-left gap-1.5 sm:gap-2"
                  >
                    <EntryMark
                      logoURL={elimination.logoURL}
                      label={elimination.teamName}
                      size="xs"
                      className="opacity-65"
                    />
                    <span className="min-w-0 flex-1 [overflow-wrap:anywhere] text-[12px] text-ink-2 line-through decoration-danger-ink/50">
                      {elimination.teamName}
                    </span>
                  </button>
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
    <span aria-hidden="true" className="flex flex-wrap items-center gap-[3px]">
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
