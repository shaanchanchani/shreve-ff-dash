"use client";

import { Fragment, useState } from "react";
import { EntryMark } from "@/components/common/entry-mark";
import { ReceiptDrawer } from "@/components/common/receipt-drawer";
import { Module } from "@/components/ui/module";
import { Tag } from "@/components/ui/tag";
import { WEEKLY_PAYOUT } from "@/lib/prize-calculations";
import { weeklyWinCounts } from "@/lib/payout-model";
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

/** Keeps Wins by team + visual bars visible on ALL viewports (fixes mobile hidden bug). */
export function WeeklyWinnersRoll({
  prizeData,
  className,
}: {
  prizeData: PrizeData;
  className?: string;
}) {
  const counts = weeklyWinCounts(prizeData);
  const most = counts[0]?.wins ?? 1;

  return (
    <Module
      title="Wins by team"
      qualifier={`${counts.length} winners`}
      className={className}
      status={
        <Tag variant="neutral">
          ${counts.reduce((s, r) => s + r.wins, 0) * WEEKLY_PAYOUT}
        </Tag>
      }
    >
      <ul className="divide-y divide-rule-2">
        {counts.map((row) => (
          <li
            key={row.teamName}
            className="flex items-center gap-2 px-2.5 py-1.5 hover:bg-paper-2"
          >
            <EntryMark logoURL={row.logoURL} label={row.teamName} size="xs" />
            <span className="min-w-0 flex-1 [overflow-wrap:anywhere] text-[12px] font-medium">
              {row.teamName}
            </span>
            <span
              aria-hidden="true"
              className="flex shrink-0 items-center gap-[2px]"
            >
              {Array.from({ length: row.wins }, (_, index) => (
                <span key={index} className="h-3 w-1.5 bg-ink" />
              ))}
              {Array.from(
                { length: Math.max(0, most - row.wins) },
                (_, index) => (
                  <span
                    key={`empty-${index}`}
                    className="h-3 w-1.5 bg-rule-2"
                  />
                ),
              )}
            </span>
            <span className="num w-9 shrink-0 text-right text-[12px] font-bold">
              ${row.wins * WEEKLY_PAYOUT}
            </span>
          </li>
        ))}
      </ul>
    </Module>
  );
}
