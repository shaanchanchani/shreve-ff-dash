"use client";

import { Fragment, useState } from "react";
import { EntryMark } from "@/components/common/entry-mark";
import { ReceiptDrawer } from "@/components/common/receipt-drawer";
import {
  getLoreForTeam,
  type ManagerLore,
} from "@/data/league-lore";
import type { PayoutLedger, PayoutRow } from "@/lib/payout-model";
import { SURVIVOR_PAYOUT, WEEKLY_PAYOUT } from "@/lib/prize-calculations";
import { qualifiedFromStandings, seasonRules } from "@/lib/standings";
import type { PrizeData } from "@/types/prizes";
import { cn } from "@/lib/utils";

/**
 * Primary payout ledger: WON / MAX + inline stacked bars + exact list of
 * awards still remaining. Tapping any team pops its timestamped group-chat receipt.
 */
export function PayoutIndex({
  prizeData,
  ledger,
  hasChampion,
  hasLongest,
  className,
}: {
  prizeData: PrizeData;
  ledger: PayoutLedger;
  hasChampion: boolean;
  hasLongest: boolean;
  className?: string;
}) {
  const [inspectedTeam, setInspectedTeam] = useState<string | null>(null);
  const { rows, dues, anythingOpen } = ledger;
  const rules = seasonRules(prizeData);
  const weeksLeft = Math.max(
    0,
    rules.regularSeasonWeeks -
      prizeData.weeklyHighScores.filter((w) => w.score > 0).length,
  );
  const regularOpen =
    (prizeData.completedWeeks ?? prizeData.weeklyHighScores.length) <
    rules.regularSeasonWeeks;

  const wonMax = Math.max(1, ...rows.map((r) => r.decided));
  const ceilingMax = Math.max(1, ...rows.map((r) => (anythingOpen ? r.max : r.decided)));
  const playoffFields = new Set(
    qualifiedFromStandings(prizeData).map((q) => q.teamName),
  );

  const openAwards: string[] = [];
  if (weeksLeft > 0) {
    openAwards.push(
      weeksLeft === 1
        ? `Wk ${rules.regularSeasonWeeks} High ($${WEEKLY_PAYOUT})`
        : `${weeksLeft}× Wk High ($${weeksLeft * WEEKLY_PAYOUT})`,
    );
  }
  if (regularOpen) {
    openAwards.push("Season High ($25)");
    openAwards.push("Unlucky ($10)");
  }
  if (!hasLongest) openAwards.push("3× Longest TD ($45)");
  if (!hasChampion) openAwards.push("1st ($210)");
  if (ledger.survivorUnresolved) openAwards.push(`Survivor ($${SURVIVOR_PAYOUT})`);
  if (dues && dues.allocationPending > 0) {
    openAwards.push(`2nd/3rd/TBD ($${dues.allocationPending})`);
  }

  return (
    <section className={cn("module module-featured min-w-0", className)}>
      <header className="flex items-center justify-between gap-2 border-b border-ink px-2.5 py-1.5">
        <h2 className="meta font-bold text-ink">
          PAYOUTS{dues ? ` // $${dues.expected} DUES` : ""}
        </h2>
        <span className="num text-[10px] font-bold text-positive-ink">
          ${ledger.totalDecided} WON / ${ledger.totalDefined} TRACKED
        </span>
      </header>

      <div className="border-b border-rule bg-paper px-2.5 py-1.5 font-mono text-[9.5px] leading-snug text-ink-2">
        <strong className="text-ink">
          {openAwards.length ? "OPEN AWARDS:" : "SEASON SETTLED:"}
        </strong>{" "}
        {openAwards.length
          ? openAwards.join(" · ")
          : "All tracked prizes awarded."}
      </div>

      <table className="w-full table-fixed border-collapse text-left">
        <caption className="sr-only">
          Payout ledger ordered by won amount with open ceiling and team chat receipts.
        </caption>
        <thead>
          <tr className="border-b border-ink/30">
            <th scope="col" className="meta py-1 pl-2.5 pr-1 text-[8px] text-ink-3">
              Team
            </th>
            <th scope="col" className="w-11 px-1 py-1 sm:w-16">
              <span className="sr-only">Won vs max scale</span>
            </th>
            <th
              scope="col"
              className="meta w-[46px] px-1.5 py-1 text-right text-[8px] text-ink-3 sm:w-[68px]"
            >
              Won
            </th>
            {anythingOpen ? (
              <th
                scope="col"
                className="meta w-[50px] py-1 pl-1 pr-2.5 text-right text-[8px] text-ink-3 sm:w-[74px]"
              >
                Max
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const open = inspectedTeam === row.teamName;
            const lore: ManagerLore | null = getLoreForTeam(row.teamName);
            const wonPct = Math.min(100, (row.decided / wonMax) * 100);
            const maxVal = anythingOpen ? row.max : row.decided;
            const maxPct = Math.min(100, (maxVal / ceilingMax) * 100);

            return (
              <Fragment key={row.teamName}>
                <tr
                  onClick={() =>
                    setInspectedTeam(open ? null : row.teamName)
                  }
                  className={cn(
                    "cursor-pointer border-b border-rule-2 last:border-b-0 transition-colors hover:bg-paper-2",
                    open && "bg-paper-2 shadow-[inset_2.5px_0_0_var(--color-vec)]",
                  )}
                >
                  <td className="min-w-0 py-1.5 pl-2.5 pr-1">
                    <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                      <EntryMark
                        logoURL={row.logoURL}
                        label={row.teamName}
                        size="xs"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12px] font-semibold leading-tight text-ink">
                          {row.teamName}
                        </span>
                        <span className="num block truncate text-[8.5px] uppercase text-ink-3">
                          {row.lines.length ? summarize(row) : "—"}
                        </span>
                      </span>
                    </div>
                  </td>

                  <td className="px-1 py-1.5">
                    <div
                      className="flex h-[7px] w-9 flex-col justify-between sm:w-14"
                      title={`Won $${row.decided} / Max $${maxVal}`}
                    >
                      <div className="h-[2.5px] w-full bg-paper-2">
                        <div
                          className="h-full bg-ink"
                          style={{ width: `${wonPct}%` }}
                        />
                      </div>
                      <div className="h-[2.5px] w-full bg-paper-2">
                        <div
                          className="h-full bg-[#b9b4a6]"
                          style={{ width: `${maxPct}%` }}
                        />
                      </div>
                    </div>
                  </td>

                  <td className="num whitespace-nowrap px-1.5 py-1.5 text-right text-[12.5px] font-bold text-ink">
                    {row.decided > 0 ? (
                      `$${Math.round(row.decided)}`
                    ) : (
                      <span className="text-ink-3">—</span>
                    )}
                  </td>

                  {anythingOpen ? (
                    <td className="num whitespace-nowrap py-1.5 pl-1 pr-2.5 text-right text-[12px] text-ink-2">
                      ${Math.round(row.max)}
                    </td>
                  ) : null}
                </tr>

                {open && lore ? (
                  <tr>
                    <td colSpan={anythingOpen ? 4 : 3} className="p-0">
                      <ReceiptDrawer
                        teamOrOwner={row.teamName}
                        footer={
                          <>
                            <span>
                              Won ${Math.round(row.decided)}
                              {anythingOpen ? ` · Max $${Math.round(row.max)}` : ""}
                              {playoffFields.has(row.teamName)
                                ? " · Playoff alive"
                                : ""}
                            </span>
                          </>
                        }
                      />
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

const summarize = (row: PayoutRow) => {
  const weeks = row.lines
    .filter((line) => line.label.startsWith("Week"))
    .map((line) => `W${line.label.replace("Week ", "")}`);
  const others = row.lines
    .filter((line) => !line.label.startsWith("Week"))
    .map((line) => line.label);
  if (weeks.length <= 2) {
    return [...weeks, ...others].join(", ");
  }
  return [`${weeks.length}× Wk`, ...others].join(" · ");
};
