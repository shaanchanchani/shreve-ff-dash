"use client";

import { Fragment, useState } from "react";
import { EntryMark } from "@/components/common/entry-mark";
import { ReceiptDrawer } from "@/components/common/receipt-drawer";
import { Module } from "@/components/ui/module";
import { WEEKLY_PAYOUT } from "@/lib/prize-calculations";
import { scoredWeeks, weeklyWinCounts } from "@/lib/payout-model";
import type { PrizeData, WeeklyWinner } from "@/types/prizes";
import { cn } from "@/lib/utils";

/** Weekly top score transaction log: tap any row for team chat receipt. */
export function WeeklyLogTable({
  winners,
  className,
}: {
  winners: WeeklyWinner[];
  className?: string;
}) {
  const [inspectedWeek, setInspectedWeek] = useState<number | null>(null);

  if (winners.length === 0) {
    return (
      <p className="px-3 py-6 text-center text-sm text-ink-2">
        No weeks have been scored yet.
      </p>
    );
  }

  return (
    <table
      className={cn("w-full table-fixed border-collapse text-left", className)}
    >
      <caption className="sr-only">
        Weekly top scores and winning teams.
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
            Team
          </th>
          <th
            scope="col"
            className="meta w-[64px] px-1.5 py-1.5 text-right text-[8.5px] text-ink-3 sm:w-[82px]"
          >
            Score
          </th>
        </tr>
      </thead>
      <tbody>
        {winners.map((winner) => {
          const open = inspectedWeek === winner.week;
          return (
            <Fragment key={winner.week}>
              <tr
                onClick={() => setInspectedWeek(open ? null : winner.week)}
                className={cn(
                  "cursor-pointer border-b border-rule-2 last:border-b-0 hover:bg-paper-2",
                  open &&
                    "bg-paper-2 shadow-[inset_2.5px_0_0_var(--color-vec)]",
                )}
              >
                <td className="num whitespace-nowrap py-1.5 pl-2.5 pr-1 text-xs text-ink-3">
                  W{String(winner.week).padStart(2, "0")}
                </td>
                <td className="min-w-0 px-1.5 py-1.5">
                  <button
                    type="button"
                    aria-expanded={open}
                    className="flex min-h-7 w-full min-w-0 items-center text-left gap-1.5 sm:gap-2"
                  >
                    <EntryMark
                      logoURL={winner.logoURL}
                      label={winner.teamName}
                      size="xs"
                    />
                    <span className="min-w-0 flex-1 [overflow-wrap:anywhere] text-[12px] font-semibold">
                      {winner.teamName}
                    </span>
                  </button>
                </td>
                <td className="num whitespace-nowrap px-1.5 py-1.5 text-right text-[12.5px] font-bold">
                  {winner.score.toFixed(2)}
                </td>
              </tr>
              {open ? (
                <tr>
                  <td colSpan={3} className="p-0">
                    <ReceiptDrawer
                      teamOrOwner={winner.teamName}
                      footer={`Week ${winner.week} High · ${winner.score.toFixed(2)} pts ($${WEEKLY_PAYOUT})`}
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

export function WeeklyWinnersRoll({
  prizeData,
  className,
}: {
  prizeData: PrizeData;
  className?: string;
}) {
  const counts = weeklyWinCounts(prizeData);
  const weeks = scoredWeeks(prizeData);
  return (
    <Module
      title="Wins by team"
      className={className}
      status={
        <span className="num text-xs font-bold">
          ${weeks.length * WEEKLY_PAYOUT} won
        </span>
      }
    >
      <ul className="divide-y divide-rule-2">
        {counts.map((row) => {
          const wins = weeks.filter((w) => w.teamName === row.teamName);
          return (
            <li key={row.teamName}>
              <details>
                <summary className="flex min-h-11 items-center gap-2 px-2.5 py-1 hover:bg-paper-2">
                  <EntryMark
                    logoURL={row.logoURL}
                    label={row.teamName}
                    size="xs"
                  />
                  <span className="min-w-0 flex-1 text-[13px] font-semibold [overflow-wrap:anywhere]">
                    {row.teamName}
                  </span>
                  <span className="num text-right text-xs text-ink-2">
                    ×{row.wins}
                  </span>
                  <span className="num w-10 shrink-0 text-right text-sm font-bold">
                    ${row.wins * WEEKLY_PAYOUT}
                  </span>
                </summary>
                {wins.map((w) => (
                  <div
                    key={w.week}
                    className="num flex justify-between bg-obsidian px-3 py-2 text-xs text-paper"
                  >
                    <span>Week {w.week}</span>
                    <strong className="text-butter">
                      {w.score.toFixed(2)}
                    </strong>
                  </div>
                ))}
                <ReceiptDrawer teamOrOwner={row.teamName} />
              </details>
            </li>
          );
        })}
      </ul>
    </Module>
  );
}
