"use client";

import { useState } from "react";
import { EntryMark } from "@/components/common/entry-mark";
import { ReceiptDrawer } from "@/components/common/receipt-drawer";
import type { PayoutLedger, PayoutRow } from "@/lib/payout-model";
import styles from "./board.module.css";

function items(row: PayoutRow) {
  return row.lines.map((line) => line.label.replace(/^Week /, "W")).join(" · ");
}

export function PrizeLeaders({ ledger }: { ledger: PayoutLedger }) {
  const [selected, select] = useState<string | null>(null);
  const top = ledger.rows[0]?.decided ?? 0;
  const leaders = ledger.rows.filter((row) => top > 0 && row.decided === top);
  const count = ledger.openAwards.reduce((n, line) => n + line.count, 0);
  const amount = ledger.openAwards.reduce(
    (n, line) => n + line.count * line.amount,
    0,
  );
  const inspected = leaders.find((row) => row.teamName === selected);

  return (
    <section className={styles.purse}>
      <div className={styles.winners}>
        <div className={styles.amount}>
          <h2 className="meta font-bold">Top winnings</h2>
          <strong
            style={{
              fontSize: top >= 100 ? "clamp(36px, 11vw, 65px)" : undefined,
            }}
          >
            ${top}
          </strong>
          {leaders.length > 1 && <span className="meta">each</span>}
        </div>
        <div className="grid min-w-0 content-center">
          {!leaders.length && <p>No awards settled yet.</p>}
          {leaders.map((row) => (
            <button
              key={row.teamName}
              type="button"
              aria-expanded={selected === row.teamName}
              className="flex min-h-9 min-w-0 items-center gap-2 py-1 text-left hover:text-butter"
              onClick={() =>
                select(selected === row.teamName ? null : row.teamName)
              }
            >
              <EntryMark label={row.teamName} logoURL={row.logoURL} size="sm" />
              <span className="min-w-0 text-[13px] font-bold leading-tight [overflow-wrap:anywhere] sm:text-[15px]">
                {row.teamName}
                <span className="num ml-2 hidden text-[10px] font-normal text-paper/80 xl:inline">
                  {items(row)}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
      {inspected && (
        <ReceiptDrawer
          teamOrOwner={inspected.teamName}
          footer={items(inspected)}
        />
      )}
      <details className={styles.breakdown}>
        <summary className="flex min-h-11 items-center gap-2 px-3 text-xs font-bold">
          <span>${ledger.totalDecided} won</span>
          <span className="ml-auto">
            {count ? `${count} open · $${amount}` : "Prize breakdown"}
          </span>
        </summary>
        <div className="border-t border-ink/30 px-3 py-2 text-xs">
          {ledger.openAwards.map((line) => (
            <div className="flex justify-between py-1" key={line.label}>
              <span>{line.label}</span>
              <span className="num">
                {line.count > 1 && `${line.count} × `}${line.amount}
              </span>
            </div>
          ))}
          <p className="mt-1 border-t border-ink/30 pt-2">
            ${ledger.totalDefined} in tracked awards.
            {ledger.dues &&
              ` $${ledger.dues.expected} in expected dues. $${ledger.dues.allocationPending} unallocated.`}
            {ledger.totalDefined > amount + ledger.totalDecided &&
              " Some results are still unconfirmed."}
          </p>
        </div>
      </details>
    </section>
  );
}

export function PayoutIndex({ ledger }: { ledger: PayoutLedger }) {
  const [inspected, select] = useState<string | null>(null);
  return (
    <section className="min-w-0 bg-paper-0">
      <div className="flex items-center justify-between bg-iris px-3 py-3">
        <h2 className="display text-sm">Winnings</h2>
        <span className="num text-xs font-bold">
          ${ledger.totalDecided} / ${ledger.totalDefined}
        </span>
      </div>
      <ol className="divide-y divide-rule-2">
        {ledger.rows.map((row) => {
          const open = inspected === row.teamName;
          return (
            <li key={row.teamName}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => select(open ? null : row.teamName)}
                className="flex min-h-11 w-full items-center gap-2 px-3 py-1.5 text-left hover:bg-paper-2 aria-expanded:bg-paper-2"
              >
                <EntryMark logoURL={row.logoURL} label={row.teamName} />
                <span className="min-w-0 flex-1 text-[13px] font-bold leading-tight [overflow-wrap:anywhere]">
                  {row.teamName}
                  {row.lines.length > 0 && (
                    <span className="num block text-[10px] font-normal text-ink-2">
                      {items(row)}
                    </span>
                  )}
                </span>
                <span aria-hidden="true" className="flex gap-0.5">
                  {row.lines.map((line, i) => (
                    <span
                      key={i}
                      className="h-3 w-1 -skew-x-12 bg-ink"
                      title={line.label}
                    />
                  ))}
                </span>
                <span className="num min-w-10 text-right text-sm font-bold">
                  ${row.decided}
                </span>
              </button>
              {open && (
                <ReceiptDrawer
                  teamOrOwner={row.teamName}
                  footer={
                    row.lines
                      .map((line) => `${line.label} +$${line.amount}`)
                      .join(" · ") || "No prizes yet"
                  }
                />
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
