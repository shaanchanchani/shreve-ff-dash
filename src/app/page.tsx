/* eslint-disable @next/next/no-img-element */
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePrizeDashboard } from "@/hooks/use-prize-dashboard";
import { useChampion } from "@/hooks/use-champion";
import { Notice } from "@/components/ui/notice";
import { TopSeamBezier } from "@/components/common/lore-bits";
import { ReceiptDrawer } from "@/components/common/receipt-drawer";
import { PayoutIndex } from "@/components/dashboard/payout-index";
import {
  LongestTDsStrip,
  SeasonHighModule,
  UnluckyModule,
} from "@/components/dashboard/records";
import { SurvivorModule } from "@/components/dashboard/survivor";
import { LatestWeeklyStrip } from "@/components/dashboard/weekly-log";
import { ModuleSkeleton } from "@/components/dashboard/skeletons";
import { SGP_VOID_STUB } from "@/data/league-lore";
import { buildPayoutLedger } from "@/lib/payout-model";
import { CURRENT_SEASON } from "@/lib/season";
import { sortedStandings } from "@/lib/standings";

export default function PayoutIndexPage() {
  const {
    prizeData,
    longestCards,
    error,
    isLoadingPrize,
    isLoadingLongest,
    longestUnavailable,
  } = usePrizeDashboard({ includeLongest: true });
  const { result: championResult, pending: championPending } =
    useChampion(prizeData);
  const [parlayOpen, setParlayOpen] = useState(false);

  const ledger = useMemo(
    () =>
      prizeData
        ? buildPayoutLedger({
            seasonYear: CURRENT_SEASON,
            prizeData,
            longestCards,
            champion: championResult?.champion.teamName ?? null,
            pending: {
              longest: isLoadingLongest,
              champion: championPending,
            },
          })
        : null,
    [prizeData, longestCards, championResult, isLoadingLongest, championPending],
  );

  if (error) {
    return (
      <Notice kind="alert" title="No data for this season yet">
        {error} The page updates on its own as soon as the season is built — no
        reload needed.
      </Notice>
    );
  }

  if (isLoadingPrize || !prizeData) {
    return (
      <div className="grid gap-2.5 lg:grid-cols-[1.22fr_0.98fr]">
        <ModuleSkeleton title="Payouts" rows={10} />
        <div className="space-y-2.5">
          <ModuleSkeleton title="Season high" rows={4} />
          <ModuleSkeleton title="Unlucky" rows={3} />
        </div>
      </div>
    );
  }

  const topSeed = sortedStandings(prizeData)[0];

  return (
    <div className="relative">
      <TopSeamBezier />

      <div className="grid items-start gap-2.5 lg:grid-cols-[1.22fr_0.98fr]">
        {ledger ? (
          <PayoutIndex
            prizeData={prizeData}
            ledger={ledger}
            hasChampion={Boolean(championResult)}
            hasLongest={longestCards.length > 0}
          />
        ) : null}

        <div className="flex min-w-0 flex-col gap-2.5">
          <SeasonHighModule prizeData={prizeData} />
          <UnluckyModule prizeData={prizeData} />
          <SurvivorModule prizeData={prizeData} />
          <LongestTDsStrip
            cards={longestCards}
            prizeData={prizeData}
            loading={isLoadingLongest}
            unavailable={longestUnavailable}
          />
          <LatestWeeklyStrip prizeData={prizeData} />

          {/* Lore margin artifacts nested in right column so desktop matches left ledger height */}
          <div className="lore-block grid gap-2 sm:grid-cols-[1.2fr_0.8fr] lg:grid-cols-1">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setParlayOpen((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setParlayOpen((prev) => !prev);
                }
              }}
              className="cursor-pointer border border-dashed border-ink bg-[#f5f8fd] px-2.5 py-2 font-mono text-[9.5px] text-ink [clip-path:polygon(0_0,100%_0,99%_35%,100%_68%,97%_100%,0_100%,1%_52%)]"
            >
              <div className="mb-1 flex items-center justify-between border-b border-dashed border-ink/35 pb-0.5">
                <span className="font-bold">FANDUEL SGP // {SGP_VOID_STUB.id}</span>
                <span className="font-bold text-danger-ink">
                  {SGP_VOID_STUB.status}
                </span>
              </div>
              <div>
                WAGER: <strong>{SGP_VOID_STUB.wager}</strong> → PAYOUT:{" "}
                <strong>{SGP_VOID_STUB.payout}</strong>
              </div>
              <div>
                LEG 3:{" "}
                <span className="text-ink-3 line-through">
                  {SGP_VOID_STUB.crossedLeg}
                </span>{" "}
                <span className="font-bold text-danger-ink">
                  {SGP_VOID_STUB.marginNote}
                </span>
              </div>
              {parlayOpen ? (
                <ReceiptDrawer
                  headerLabel="RECEIPTS // VOID PARLAY & AJ BARNER"
                  receipts={[...SGP_VOID_STUB.receipts]}
                  className="mt-1.5 border border-ink"
                />
              ) : null}
            </div>

            <Link
              href="/playoffs"
              className="flex items-center justify-between gap-2 border border-ink bg-paper px-2.5 py-2 font-mono text-[9.5px] transition-colors hover:bg-paper-2"
            >
              <div className="min-w-0">
                <div className="font-bold text-ink">MINI_PREVIEW.SVG</div>
                <div className="truncate text-ink-2">
                  {topSeed
                    ? `#1 ${topSeed.teamName}`
                    : "Playoff seedings"}
                </div>
                <div className="font-bold text-gold">
                  {topSeed
                    ? `#1 SEED · ${topSeed.wins}–${topSeed.losses}`
                    : "PLAYOFFS →"}
                </div>
              </div>
              <img
                src="/lore/zach-ps1-driver.png"
                alt="Seed #1 low-poly cutout"
                width={30}
                height={30}
                decoding="async"
                className="h-[30px] w-[30px] shrink-0 border border-ink bg-obsidian object-cover object-top"
              />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
