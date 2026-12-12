"use client";

import { useState } from "react";
import { useLeagueHistory } from "@/hooks/use-league-history";
import { PlayerMark } from "@/components/common/entry-mark";
import { playerLog, starters } from "@/lib/season-history";
import { teamKey } from "@/lib/history-model";
import type { HistoricalMatchup, HistoricalPlayer } from "@/types/history";

function Name({ player: p }: { player: HistoricalPlayer }) {
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      <PlayerMark name={p.name} headshotURL={p.headshotURL} size={24} />
      <span className="min-w-0 text-xs font-bold leading-tight [overflow-wrap:anywhere]">
        {p.name}
      </span>
    </span>
  );
}

function Missing({ loading }: { loading: boolean }) {
  return (
    <div role="status" className="px-3 py-4 text-xs">
      {loading ? "Loading lineups…" : "No lineup on file."}
    </div>
  );
}

export function SeasonPlayers({
  season,
  owner,
  games,
}: {
  season: number;
  owner: string;
  games: HistoricalMatchup[];
}) {
  const { data, isLoading } = useLeagueHistory();
  const [more, showMore] = useState(false);
  if (!data) return <Missing loading={isLoading} />;
  const ids = new Set(
    games
      .filter(
        (g) =>
          g.seasonId === season &&
          (teamKey(g.home) === owner || teamKey(g.away) === owner),
      )
      .map((g) => g.id),
  );
  const log = playerLog(
    data.matchups.filter((g) => ids.has(g.id)),
    owner,
    season,
  );
  if (!log.rows.length) return <Missing loading={false} />;
  const covered = log.games - log.missing;
  return (
    <div className="bg-paper-0 text-ink">
      {covered < ids.size && (
        <p className="bg-butter px-2 py-1 text-xs">
          Lineups available for {covered} of {ids.size} games
        </p>
      )}
      <div className="meta flex items-center gap-2 border-b border-rule p-2 text-ink-2">
        <span className="mr-auto">Starters</span>
        <span>Starts</span>
        <span className="w-16 text-right">Points</span>
      </div>
      {log.rows
        .slice(0, more ? undefined : 5)
        .map(({ player, total, games: logs }) => (
          <details key={player.id} className="border-b border-rule-2">
            <summary className="flex min-h-11 items-center gap-1.5 px-2">
              <Name player={player} />
              <span className="num ml-auto text-xs text-ink-2">
                {logs.length}
              </span>
              <span className="num w-14 shrink-0 text-right text-xs font-bold">
                {total.toFixed(2)}
              </span>
            </summary>
            <ol className="bg-paper-2 px-2 py-1">
              {logs.map((g) => (
                <li
                  key={g.week}
                  className="flex items-center gap-2 py-1 text-xs"
                >
                  <span className="num w-6 shrink-0">W{g.week}</span>
                  <span className="num w-8 shrink-0 text-[10px] text-ink-2">
                    {g.slot}
                  </span>
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    {g.opponent}
                  </span>
                  <span className="num ml-auto font-bold">
                    {g.points.toFixed(2)}
                  </span>
                </li>
              ))}
            </ol>
          </details>
        ))}
      {log.rows.length > 5 && (
        <button
          type="button"
          className="min-h-11 w-full bg-paper-2 text-xs font-bold"
          aria-expanded={more}
          onClick={() => showMore(!more)}
        >
          {more ? "Top five" : `All ${log.rows.length} starters`}
        </button>
      )}
    </div>
  );
}

export function GameLineups({
  gameId,
  owner,
}: {
  gameId: string;
  owner: string;
}) {
  const { data, isLoading } = useLeagueHistory();
  const game = data?.matchups.find((g) => g.id === gameId);
  if (!game) return <Missing loading={isLoading} />;
  const sides =
    teamKey(game.home) === owner
      ? [game.home, game.away]
      : [game.away, game.home];
  return (
    <div className="grid items-start gap-2 bg-paper-2 p-2 sm:grid-cols-2">
      {sides.map((team) => {
        const active = starters(team);
        return (
          <div className="min-w-0 bg-paper-0" key={team.teamId}>
            <div className="flex justify-between gap-1 bg-iris p-2 text-xs font-bold">
              <span>{team.teamName}</span>
              <span className="num">{team.score.toFixed(2)}</span>
            </div>
            {active ? (
              <ul className="divide-y divide-rule-2 px-2">
                {active.map((p) => (
                  <li className="flex min-h-9 items-center gap-1.5" key={p.id}>
                    <span className="num w-8 shrink-0 text-[10px] text-ink-2">
                      {p.position}
                    </span>
                    <Name player={p} />
                    <span className="num ml-auto text-xs">
                      {p.points.toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Missing loading={false} />
            )}
          </div>
        );
      })}
    </div>
  );
}
