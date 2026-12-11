"use client";

import { usePrizeDashboard } from "@/hooks/use-prize-dashboard";
import { Module } from "@/components/ui/module";
import { Notice } from "@/components/ui/notice";
import { EntryMark } from "@/components/common/entry-mark";
import { TopSeamBezier } from "@/components/common/lore-bits";
import { ReceiptDrawer } from "@/components/common/receipt-drawer";
import { FieldStrength, SurvivorLadder } from "@/components/dashboard/survivor";
import { ModuleSkeleton } from "@/components/dashboard/skeletons";
import { getLoreForTeam } from "@/data/league-lore";
import { SURVIVOR_PAYOUT, getTeamLogo } from "@/lib/prize-calculations";
import { survivorState } from "@/lib/payout-model";

export default function SurvivorProgramPage() {
  const { prizeData, error, isLoadingPrize } = usePrizeDashboard();

  if (error) {
    return (
      <Notice kind="alert" title="No data for this season yet">
        {error}
      </Notice>
    );
  }

  if (isLoadingPrize || !prizeData) {
    return (
      <div className="space-y-2.5">
        <ModuleSkeleton title="Survivor winner" rows={2} />
        <ModuleSkeleton title="Weekly knockouts" rows={8} />
      </div>
    );
  }

  const state = survivorState(prizeData);
  const alive = state.alive.length;
  const winner =
    alive === 1
      ? state.alive[0]
      : state.poolExhausted && state.finalEntrant
        ? state.finalEntrant.teamName
        : null;
  const winnerLore = getLoreForTeam(winner);

  return (
    <div className="relative space-y-2.5">
      <TopSeamBezier />

      <section className="border border-ink bg-obsidian p-3 text-paper">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="meta font-bold text-[#e6c675]">
              SURVIVOR // ${SURVIVOR_PAYOUT} · {alive}/{state.fieldSize} ALIVE
            </p>
            {winner ? (
              <div className="mt-1.5 flex items-center gap-2">
                <EntryMark
                  logoURL={getTeamLogo(prizeData, winner)}
                  label={winner}
                  size="sm"
                />
                <span className="text-base font-bold text-paper">{winner}</span>
                {winnerLore?.bearsChip ? (
                  <span className="lore-inline border border-white/25 bg-white/10 px-1.5 py-0.5 font-mono text-[9px] text-paper/85">
                    [Chicago Bears ×]
                  </span>
                ) : null}
              </div>
            ) : (
              <p className="mt-1 font-mono text-xs text-paper/75">
                Lowest active scorer cut weekly.
              </p>
            )}
          </div>

          <FieldStrength fieldSize={state.fieldSize} remaining={alive} />
        </div>

        {alive > 1 ? (
          <div className="mt-2.5 flex flex-wrap gap-1 border-t border-white/15 pt-2">
            {state.alive.map((teamName) => (
              <span
                key={teamName}
                className="inline-flex items-center gap-1.5 border border-white/20 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-paper"
              >
                <EntryMark
                  logoURL={getTeamLogo(prizeData, teamName)}
                  label={teamName}
                  size="xs"
                />
                {teamName}
              </span>
            ))}
          </div>
        ) : null}

        {winner ? (
          <ReceiptDrawer
            teamOrOwner={winner}
            className="mt-2.5 border border-ink"
          />
        ) : null}
      </section>

      <Module
        title="Knockout log"
        qualifier={`${state.eliminations.length} cuts · Tap row for quote`}
        featured
      >
        <SurvivorLadder prizeData={prizeData} />
      </Module>
    </div>
  );
}
