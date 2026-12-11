import type { PrizeData, LongestKey, LongestTDs } from "../types/prizes";

export type LeagueConfig = {
  season: number;
  league: string;
  /** Sleeper roster ID to canonical season entry ID, verified at cutover. */
  entries: Record<string, string>;
};

export type Lineup = {
  roster_id: number;
  matchup_id: number | null;
  starters: string[];
  points: number;
  custom_points?: number | null;
};

type StatKey = "rush_td_lng" | "pass_td_lng" | "rec_td_lng";
type Week = {
  week: number;
  lineups: Lineup[];
  stats: Record<string, Partial<Record<StatKey, number>>>;
};

const categories = {
  rush_td_lng: "longest_started_rushing_td",
  pass_td_lng: "longest_started_passing_td",
  rec_td_lng: "longest_started_receiving_td",
} as const;

type Play = { yards: number; week: number; entry: string; player: string };
type Totals = { pointsFor: number; pointsAgainst: number };
export type SeasonReport = {
  season: number;
  through: number;
  regularWeeks: number;
  totals: Record<string, Totals>;
  leaders: Partial<Record<LongestKey, Play[]>>;
};

export function buildSeasonReport(
  config: LeagueConfig,
  weeks: Week[],
  regularWeeks: number,
): SeasonReport {
  // Keep the order of the provider roster map out of the response.
  const entries = Object.values(config.entries).sort();
  if (entries.length < 2 || new Set(entries).size !== entries.length) {
    throw new Error("Ambiguous roster mapping");
  }
  const totals = Object.fromEntries(
    entries.map((id) => [id, { pointsFor: 0, pointsAgainst: 0 }]),
  );
  const leaders: SeasonReport["leaders"] = {};
  for (const [index, { week, lineups, stats }] of weeks.entries()) {
    const regular = week <= regularWeeks;
    const field = new Set(lineups.map((row) => row.roster_id));
    if (
      week !== index + 1 ||
      !lineups.length ||
      field.size !== lineups.length ||
      (regular && field.size !== entries.length) ||
      !Object.keys(stats).length
    ) {
      throw new Error("Incomplete weekly data");
    }
    for (const row of lineups) {
      const entry = config.entries[row.roster_id];
      if (!entry || !Array.isArray(row.starters))
        throw new Error("Missing lineup");
      if (regular) {
        const pair = lineups.filter(
          (other) => other.matchup_id === row.matchup_id,
        );
        const opponent = pair.find((other) => other !== row);
        const points = row.custom_points ?? row.points;
        const against = opponent?.custom_points ?? opponent?.points;
        if (
          row.matchup_id == null ||
          pair.length !== 2 ||
          !Number.isFinite(points) ||
          typeof against !== "number" ||
          !Number.isFinite(against)
        ) {
          throw new Error("Incomplete matchup");
        }
        totals[entry].pointsFor += Math.round(points * 100);
        totals[entry].pointsAgainst += Math.round(against * 100);
      }
      for (const player of new Set(row.starters)) {
        // Defense IDs are team abbreviations. Their stats include offensive totals.
        if (!/^[1-9]\d*$/.test(player)) continue;
        for (const stat of Object.keys(categories) as StatKey[]) {
          const yards = stats[player]?.[stat];
          if (!yards || !Number.isInteger(yards) || yards <= 0 || yards > 99)
            continue;
          const key = categories[stat];
          const best = leaders[key]?.[0]?.yards ?? 0;
          const play = { yards, week, entry, player };
          if (yards > best) leaders[key] = [play];
          else if (yards === best) leaders[key]?.push(play);
        }
      }
    }
  }
  return {
    season: config.season,
    through: weeks.length,
    regularWeeks,
    leaders,
    totals,
  };
}

// Keep the snapshot immutable. Apply final stat corrections only for matching
// scoring periods and a complete canonical field. Never join by team name.
export function applyReport(data: PrizeData, report: SeasonReport) {
  const byId = new Map(
    data.standings.map((team) => [team.seasonEntryId, team]),
  );
  if (
    byId.size !== data.standings.length ||
    byId.size !== Object.keys(report.totals).length ||
    data.standings.some(
      (team) => !team.seasonEntryId || !report.totals[team.seasonEntryId],
    )
  ) {
    return null;
  }
  const touchdowns: LongestTDs = {};
  for (const key of Object.values(categories)) {
    const plays = report.leaders[key];
    if (!plays?.length) continue;
    const owners = new Set(plays.map((play) => byId.get(play.entry)?.teamName));
    const first = plays[0];
    touchdowns[key] = {
      yards: first.yards,
      week: first.week,
      player: first.player,
      fantasy_owner:
        owners.size === 1 ? byId.get(first.entry)?.teamName : undefined,
      tied: plays.slice(1).map((play) => ({
        player: play.player,
        week: play.week,
        owner: byId.get(play.entry)?.teamName,
      })),
      firstOwner: byId.get(first.entry)?.teamName,
    };
  }
  if (
    data.completedWeeks !== Math.min(report.regularWeeks, report.through) ||
    data.rules?.regularSeasonWeeks !== report.regularWeeks
  ) {
    return { data, touchdowns };
  }
  const standings = data.standings.map((team) => ({
    ...team,
    pointsFor: report.totals[team.seasonEntryId!].pointsFor / 100,
  }));
  const unluckyTeams = standings
    .map((team) => ({
      ...team,
      pointsAgainst: report.totals[team.seasonEntryId!].pointsAgainst / 100,
    }))
    .sort((a, b) => b.pointsAgainst - a.pointsAgainst)
    .slice(0, data.unluckyTeams.length)
    .map((team, index) => ({ ...team, rank: index + 1 }));
  return { data: { ...data, standings, unluckyTeams }, touchdowns };
}
