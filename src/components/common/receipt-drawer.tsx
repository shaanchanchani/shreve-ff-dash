import type { ReactNode } from "react";
import { getLoreForTeam, type LoreReceipt } from "@/data/league-lore";
import { cn } from "@/lib/utils";

/**
 * Inline group-chat receipt inspector revealed on tap. Keeps raw monospace
 * timestamps and verbatim Shreve FF quotes inside a sharp vector-ruled frame.
 */
export function ReceiptDrawer({
  teamOrOwner,
  receipts: explicitReceipts,
  headerLabel,
  footer,
  className,
}: {
  teamOrOwner?: string | null;
  receipts?: LoreReceipt[];
  headerLabel?: string;
  footer?: ReactNode;
  className?: string;
}) {
  const lore = getLoreForTeam(teamOrOwner);
  const items = explicitReceipts ?? lore?.receipts ?? [];
  if (items.length === 0 && !footer) return null;

  const title =
    headerLabel ??
    (lore
      ? `RECEIPTS // ${lore.ownerName.toUpperCase()} (${lore.teamNames[0]})`
      : `RECEIPTS // ${teamOrOwner ?? "LEAGUE"}`);

  return (
    <div
      className={cn(
        "receipt border-t border-ink bg-paper-2 px-2.5 py-2 text-[11px]",
        className,
      )}
    >
      <p className="meta mb-1.5 font-bold text-ink-2">{title}</p>
      <div className="space-y-1.5">
        {items.map((item, idx) => (
          <div
            key={`${item.ts}-${idx}`}
            className="border-l-2 border-vec pl-2 leading-snug"
          >
            <span className="num block text-[9px] text-ink-2">{item.ts}</span>
            <span className="block font-medium text-ink">{item.quote}</span>
          </div>
        ))}
      </div>
      {footer ? (
        <div className="num mt-1.5 border-t border-dashed border-ink/30 pt-1 text-[9px] leading-snug text-ink-2">
          {footer}
        </div>
      ) : null}
    </div>
  );
}
