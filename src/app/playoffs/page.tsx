"use client";

import { useMemo, useState } from "react";
import { usePrizeDashboard } from "@/hooks/use-prize-dashboard";
import { useLeagueHistorySummary } from "@/hooks/use-league-history";
import { Notice } from "@/components/ui/notice";
import { TopSeamBezier } from "@/components/common/lore-bits";
import { BracketSchematic } from "@/components/playoffs/bracket-schematic";
import { BracketResult } from "@/components/playoffs/bracket-result";
import {
  StandingsTable,
  type ConditionalOddsMap,
} from "@/components/playoffs/standings-table";
import { ModuleSkeleton } from "@/components/dashboard/skeletons";
import { NEWSLETTER_2026_W14 } from "@/data/newsletter-2026-w14";
import { derivePostseasonStart } from "@/lib/history-model";
import { resolvePlayoffBracket } from "@/lib/playoff-bracket";
import { FIRST_PLACE_PAYOUT } from "@/lib/prize-calculations";
import { regularSeasonComplete } from "@/lib/payout-model";
import { CURRENT_SEASON } from "@/lib/season";
import {
  qualifiedFromStandings,
  seasonRules,
  sortedStandings,
} from "@/lib/standings";

export default function PlayoffPicturePage() {
  const { prizeData, error, isLoadingPrize } = usePrizeDashboard();
  const { data: history } = useLeagueHistorySummary();
  const [bracketOpen, setBracketOpen] = useState(false);

  const seasonMatchups = useMemo(
    () =>
      (history?.matchups ?? []).filter(
        (matchup) => matchup.seasonId === CURRENT_SEASON,
      ),
    [history?.matchups],
  );

  const firstPlayoffWeek = useMemo(
    () => derivePostseasonStart(seasonMatchups).get(CURRENT_SEASON) ?? null,
    [seasonMatchups],
  );

  const qualifiedEntries = useMemo(
    () => (prizeData ? qualifiedFromStandings(prizeData) : []),
    [prizeData],
  );

  const bracket = useMemo(
    () =>
      resolvePlayoffBracket({
        matchups: seasonMatchups,
        qualified: qualifiedEntries,
        firstPlayoffWeek,
      }),
    [seasonMatchups, qualifiedEntries, firstPlayoffWeek],
  );

  const actualByes = useMemo(() => {
    if (!bracket) return null;
    return new Set(
      bracket.columns[0].flatMap((node) =>
        node.kind === "bye" ? [node.teamName] : [],
      ),
    );
  }, [bracket]);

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
        <ModuleSkeleton title="Standings" rows={10} />
      </div>
    );
  }

  const rawStandings = sortedStandings(prizeData);
  const {
    playoffTeamCount: playoffTeams,
    playoffByeCount: byeCount,
    regularSeasonWeeks,
  } = seasonRules(prizeData);
  const complete = regularSeasonComplete(prizeData);

  // Enrich active 2026 regular season with live Monte Carlo sims so #7/#8 are not falsely stamped OUT.
  const simLookup =
    CURRENT_SEASON === 2026 && !complete
      ? new Map(
          NEWSLETTER_2026_W14.teams.map((t) => [t.teamName.toLowerCase(), t]),
        )
      : null;

  const standings = simLookup
    ? rawStandings.map((entry) => {
        const sim = simLookup.get(entry.teamName.toLowerCase());
        if (!sim) return entry;
        return {
          ...entry,
          playoffOdds: sim.simOdds.playoffPct / 100,
          byeOdds: sim.simOdds.byePct / 100,
        };
      })
    : rawStandings;

  const conditionalByTeam: ConditionalOddsMap | undefined = simLookup
    ? Object.fromEntries(
        standings.flatMap((entry) => {
          const sim = simLookup.get(entry.teamName.toLowerCase());
          return sim ? [[entry.teamName, sim.simOdds.conditional]] : [];
        }),
      )
    : undefined;

  const seeds = standings.slice(0, playoffTeams);
  const enoughSeeds = seeds.length >= playoffTeams;
  const playedState = actualByes
    ? {
        byes: actualByes,
        qualified: new Set(qualifiedEntries.map((entry) => entry.teamName)),
      }
    : null;

  const showBracketBody = Boolean(bracket) || bracketOpen;

  return (
    <div className="relative space-y-2.5">
      <TopSeamBezier />

      {/* Collapsible bracket drawer — collapsed before playoffs start so standings lead on mobile */}
      <section className="module bg-paper-0">
        <button
          type="button"
          onClick={() => setBracketOpen((prev) => !prev)}
          aria-expanded={showBracketBody}
          className="flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-2 text-left hover:bg-paper-2"
        >
          <span className="meta font-bold text-ink">
            BRACKET // W{regularSeasonWeeks + 1}–{regularSeasonWeeks + 3}
          </span>
          <span className="num text-[9.5px] text-ink-2">
            {bracket
              ? `CHAMPION: ${bracket.champion.teamName}`
              : `${playoffTeams} TEAMS · ${byeCount} BYES ${showBracketBody ? "▾" : "▸"}`}
          </span>
        </button>

        {showBracketBody ? (
          <div className="border-t border-rule">
            {bracket ? (
              <BracketResult
                bracket={bracket}
                championPrize={FIRST_PLACE_PAYOUT}
              />
            ) : enoughSeeds ? (
              <BracketSchematic
                seeds={seeds}
                byeCount={byeCount}
                championPrize={FIRST_PLACE_PAYOUT}
                postseasonWeeks={{
                  round1: regularSeasonWeeks + 1,
                  semifinal: regularSeasonWeeks + 2,
                  final: regularSeasonWeeks + 3,
                }}
              />
            ) : (
              <p className="px-3 py-6 text-center text-xs text-ink-2">
                Not enough ranked teams to draw a bracket.
              </p>
            )}
          </div>
        ) : null}
      </section>

      <StandingsTable
        standings={standings}
        playedState={playedState}
        playoffTeams={playoffTeams}
        byeCount={byeCount}
        complete={complete}
        conditionalByTeam={conditionalByTeam}
      />
    </div>
  );
}
