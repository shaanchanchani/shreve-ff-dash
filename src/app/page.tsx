"use client";

import { usePrizeDashboard } from "@/hooks/use-prize-dashboard";
import { useChampion } from "@/hooks/use-champion";
import { Notice } from "@/components/ui/notice";
import { PayoutIndex, PrizeLeaders } from "@/components/dashboard/payout-index";
import {
  Records,
  SeedCard,
  Matchups,
  Ticket,
} from "@/components/dashboard/records";
import { buildPayoutLedger } from "@/lib/payout-model";
import { CURRENT_SEASON } from "@/lib/season";
import { sortedStandings } from "@/lib/standings";

export default function PrizeBoard() {
  const {
    prizeData,
    longestCards,
    through,
    error,
    isLoadingLongest,
    canSettleLongest,
  } = usePrizeDashboard({ includeLongest: true });
  const { result, pending } = useChampion(prizeData);
  if (error)
    return (
      <Notice kind="alert" title="Prizes">
        {error}
      </Notice>
    );
  if (!prizeData)
    return (
      <div role="status" aria-label="Loading prizes" className="grid gap-3">
        <div className="h-40 animate-pulse bg-white/10" />
        <div className="h-32 animate-pulse bg-iris/20" />
        <div className="h-60 animate-pulse bg-white/10" />
      </div>
    );
  const ledger = buildPayoutLedger({
    seasonYear: CURRENT_SEASON,
    prizeData,
    longestCards: result && !canSettleLongest ? [] : longestCards,
    champion: result?.champion.teamName,
    pending: { champion: pending, longest: isLoadingLongest },
  });
  return (
    <div className="grid gap-3">
      <div className="grid gap-3 md:grid-cols-[1.3fr_1fr]">
        <PrizeLeaders ledger={ledger} />
        <SeedCard
          standings={sortedStandings(prizeData)}
          prizeData={prizeData}
        />
      </div>
      <div className="grid items-start gap-3 lg:grid-cols-[1fr_1fr]">
        <div className="grid min-w-0 gap-3">
          <Records
            prizeData={prizeData}
            cards={longestCards}
            loading={isLoadingLongest}
            through={through}
          />
          <Matchups week={prizeData.liveWeek} />
          <Ticket />
        </div>
        <div className="hidden lg:block">
          <PayoutIndex ledger={ledger} />
        </div>
      </div>
    </div>
  );
}
