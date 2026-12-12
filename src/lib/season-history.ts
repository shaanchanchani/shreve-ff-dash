import type {
  HistoricalMatchup,
  HistoricalMatchupTeam,
  HistoricalPlayer,
  SeasonDescriptor,
} from "../types/history.ts";
import { hasPlayed, isPostseason, teamKey } from "./history-model.ts";

export type WeeklyComparison = {
  season: number;
  week: number;
  actual: number;
  expected: number;
  points: number;
};
type SeasonLine = {
  weeks: WeeklyComparison[];
  season: number;
  team: string;
  wins: number;
  losses: number;
  ties: number;
  points: number;
  compared: number;
  actual: number;
  expected: number;
};

const result = (score: number, other: number) =>
  score === other ? 0.5 : Number(score > other);

// One H2H win is available each week. The baseline is the fraction of possible
// opponents this score would have beaten, with half credit for ties. Do not
// count the separate league median win or extrapolate a partial slate.
export function ownerSeasons(
  games: HistoricalMatchup[],
  owner: string,
  seasons: SeasonDescriptor[],
  starts: Map<number, number | null>,
) {
  const field = new Map(seasons.map((s) => [s.seasonId, s.teams.length]));
  const weeks = new Map<string, HistoricalMatchupTeam[]>();
  const lines = new Map<number, SeasonLine>();
  const played = games.filter(hasPlayed);
  for (const game of played) {
    if (isPostseason(game, starts)) continue;
    const key = game.seasonId + "-" + game.week;
    const slate = weeks.get(key) ?? [];
    slate.push(game.home, game.away);
    weeks.set(key, slate);
  }
  for (const g of played) {
    const [us, them] =
      teamKey(g.home) === owner ? [g.home, g.away] : [g.away, g.home];
    if (teamKey(us) !== owner) continue;
    const row: SeasonLine = lines.get(g.seasonId) ?? {
      weeks: [],
      season: g.seasonId,
      team: us.teamName,
      wins: 0,
      losses: 0,
      ties: 0,
      points: 0,
      compared: 0,
      actual: 0,
      expected: 0,
    };
    const won = result(us.score, them.score);
    if (won === 1) row.wins++;
    else if (won === 0) row.losses++;
    else row.ties++;
    row.points += us.score;
    const slate = weeks.get(g.seasonId + "-" + g.week);
    if (
      !isPostseason(g, starts) &&
      slate &&
      slate.length === field.get(g.seasonId) &&
      new Set(slate.map(teamKey)).size === slate.length
    ) {
      row.compared++;
      row.actual += won;
      const expected =
        slate.reduce(
          (sum, t) => (t === us ? sum : sum + result(us.score, t.score)),
          0,
        ) /
        (slate.length - 1);
      row.expected += expected;
      row.weeks.push({
        season: g.seasonId,
        week: g.week,
        actual: won,
        expected,
        points: us.score,
      });
    }
    lines.set(g.seasonId, row);
  }
  return [...lines.values()].sort((a, b) => b.season - a.season);
}

export function starters(team: HistoricalMatchupTeam) {
  if (team.rosterUnavailable || !team.roster?.length) return null;
  const active = team.roster.filter(
    (p) => !["BN", "Bench", "IR"].includes(p.position),
  );
  if (
    !active.length ||
    active.some(
      (p) =>
        !p.position || !p.name || p.id == null || !Number.isFinite(p.points),
    ) ||
    new Set(active.map((p) => String(p.id))).size !== active.length
  )
    return null;
  return active;
}

type PlayerLine = {
  player: HistoricalPlayer;
  total: number;
  games: { week: number; opponent: string; points: number; slot: string }[];
};
export function playerLog(
  games: HistoricalMatchup[],
  owner: string,
  season: number,
) {
  const players = new Map<string, PlayerLine>();
  const seen = new Set<string>();
  let missing = 0;
  for (const g of games) {
    if (g.seasonId !== season || !hasPlayed(g) || seen.has(g.id)) continue;
    const [us, them] =
      teamKey(g.home) === owner ? [g.home, g.away] : [g.away, g.home];
    if (teamKey(us) !== owner) continue;
    seen.add(g.id);
    const lineup = starters(us);
    if (!lineup) {
      missing++;
      continue;
    }
    for (const p of lineup) {
      const id = String(p.id);
      const row: PlayerLine = players.get(id) ?? {
        player: p,
        total: 0,
        games: [],
      };
      row.total += Math.round(p.points * 100);
      row.games.push({
        week: g.week,
        opponent: them.teamName,
        points: p.points,
        slot: p.position,
      });
      players.set(id, row);
    }
  }
  return {
    missing,
    games: seen.size,
    rows: [...players.values()]
      .map((p) => ({
        ...p,
        total: p.total / 100,
        games: p.games.sort((a, b) => b.week - a.week),
      }))
      .sort(
        (a, b) =>
          b.total - a.total || a.player.name.localeCompare(b.player.name),
      ),
  };
}

// Some providers use new player IDs after a migration. Reuse media only for a
// unique name and position match. Points and starts always follow the ID.
export function historyMedia(
  games: HistoricalMatchup[],
  media: Record<string, string>,
) {
  const fallback = new Map<string, string | null>();
  const key = (p: HistoricalPlayer) =>
    p.name.trim().toLowerCase() + "|" + p.realPosition;
  for (const game of games)
    for (const team of [game.home, game.away])
      for (const p of team.roster ?? []) {
        const url = media[String(p.id)];
        if (!url || !p.name || !p.realPosition) continue;
        const id = key(p);
        if (!fallback.has(id)) fallback.set(id, url);
        else if (fallback.get(id) !== url) fallback.set(id, null);
      }
  return (p: HistoricalPlayer) => {
    if (["DEF", "D/ST"].includes(p.position)) {
      const name = p.name
        .replace(/ D\/ST$/i, "")
        .trim()
        .split(" ")
        .at(-1)
        ?.toLowerCase();
      const code = name ? defenses[name] : undefined;
      if (code)
        return "https://a.espncdn.com/i/teamlogos/nfl/500/" + code + ".png";
    }
    return (
      media[String(p.id)] ??
      p.headshotURL ??
      (p.realPosition && p.name
        ? (fallback.get(key(p)) ?? undefined)
        : undefined)
    );
  };
}
const defenses: Record<string, string> = {
  cardinals: "ari",
  falcons: "atl",
  ravens: "bal",
  bills: "buf",
  panthers: "car",
  bears: "chi",
  bengals: "cin",
  browns: "cle",
  cowboys: "dal",
  broncos: "den",
  lions: "det",
  packers: "gb",
  texans: "hou",
  colts: "ind",
  jaguars: "jax",
  chiefs: "kc",
  raiders: "lv",
  chargers: "lac",
  rams: "lar",
  dolphins: "mia",
  vikings: "min",
  patriots: "ne",
  saints: "no",
  giants: "nyg",
  jets: "nyj",
  eagles: "phi",
  steelers: "pit",
  "49ers": "sf",
  seahawks: "sea",
  buccaneers: "tb",
  titans: "ten",
  commanders: "wsh",
};
