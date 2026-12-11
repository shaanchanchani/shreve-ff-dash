"use client";

import { usePrizeDashboard } from "@/hooks/use-prize-dashboard";
import { Module } from "@/components/ui/module";
import { Notice } from "@/components/ui/notice";
import { EntryMark } from "@/components/common/entry-mark";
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
  const winner = alive === 1 ? state.alive[0] : null;
  const winnerLore = getLoreForTeam(winner);

  return (
    <div className="relative space-y-2.5">
      <section className="pcb-obsidian border border-white/20 p-3 text-paper">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="meta font-bold text-[#e6c675]">
              {winner ? "Winner" : `${alive} left`} · ${SURVIVOR_PAYOUT}
            </p>
            {winner ? (
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <EntryMark
                  logoURL={getTeamLogo(prizeData, winner)}
                  label={winner}
                  size="sm"
                />
                <span className="display text-[26px] text-butter">
                  {winner}
                </span>
                {winnerLore?.bearsChip ? (
                  <span className="lore-inline border border-white/25 bg-white/10 px-1.5 py-0.5 font-mono text-[9px] text-paper/85">
                    [Chicago Bears ×]
                  </span>
                ) : null}
              </div>
            ) : (
              <p className="mt-1 font-mono text-xs text-paper/75">
                {state.poolExhausted
                  ? "Result under review"
                  : "Still in contention"}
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
          <details className="mt-2">
            <summary className="meta flex min-h-8 items-center justify-between">
              Winner’s receipts
            </summary>
            <ReceiptDrawer
              teamOrOwner={winner}
              className="mt-1 border border-ink"
            />
          </details>
        ) : null}
      </section>

      <Module title="Knockout log" featured>
        <SurvivorLadder prizeData={prizeData} />
      </Module>
    </div>
  );
}
