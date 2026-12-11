import {
  buildSeasonReport,
  type LeagueConfig,
  type Lineup,
} from "@/lib/season-report";
import { CURRENT_SEASON } from "@/lib/season";

// Cache the compact report as one unit. A failed regeneration retains the last
// successful version, without ever delaying the main Convex subscription.
export const dynamic = "force-static";
export const revalidate = 1800;

async function sleeper<T>(path: string): Promise<T> {
  const response = await fetch(`https://api.sleeper.app/v1/${path}`, {
    signal: AbortSignal.timeout(8000),
    next: { revalidate },
  });
  if (!response.ok) throw new Error(`Sleeper returned ${response.status}`);
  return response.json();
}

export async function GET() {
  const raw = process.env.SLEEPER_PRIZES;
  if (!raw) return Response.json(null);
  const config: LeagueConfig = JSON.parse(raw);
  if (config.season !== CURRENT_SEASON || !/^\d+$/.test(config.league))
    return Response.json(null);
  const [state, league] = await Promise.all([
    sleeper<{ season: string; week: number; season_type: string }>("state/nfl"),
    sleeper<{ season: string; settings: { playoff_week_start: number } }>(
      `league/${config.league}`,
    ),
  ]);
  const regularWeeks = league.settings.playoff_week_start - 1;
  if (
    Number(league.season) !== config.season ||
    !Number.isInteger(regularWeeks) ||
    regularWeeks < 1
  ) {
    throw new Error("Missing season rules");
  }
  const lastWeek = regularWeeks + 3;
  const seasonEnded =
    Number(state.season) > config.season ||
    (Number(state.season) === config.season && state.season_type === "post");
  const through = seasonEnded
    ? lastWeek
    : Number(state.season) === config.season && state.season_type === "regular"
      ? Math.min(state.week - 1, lastWeek)
      : 0;
  if (through < 1) return Response.json(null);
  const weeks = [];
  for (let start = 1; start <= through; start += 4) {
    const batch = Array.from(
      { length: Math.min(4, through - start + 1) },
      (_, i) => start + i,
    );
    weeks.push(
      ...(await Promise.all(
        batch.map(async (week) => {
          const [lineups, stats] = await Promise.all([
            sleeper<Lineup[]>(`league/${config.league}/matchups/${week}`),
            sleeper<Record<string, Record<string, number>>>(
              `stats/nfl/regular/${config.season}/${week}`,
            ),
          ]);
          return { week, lineups, stats };
        }),
      )),
    );
  }

  const report = buildSeasonReport(config, weeks, regularWeeks);
  const plays = Object.values(report.leaders).flat();
  const names = new Map(
    await Promise.all(
      [...new Set(plays.map((play) => play.player))].map(async (id) => {
        const response = await fetch(
          `https://api.sleeper.com/players/nfl/${id}`,
          {
            signal: AbortSignal.timeout(5000),
            next: { revalidate: 86400 },
          },
        );
        if (!response.ok) throw new Error("Missing player metadata");
        const player = await response.json();
        if (player.player_id !== id || !player.last_name)
          throw new Error("Invalid player metadata");
        return [
          id,
          [player.first_name, player.last_name].filter(Boolean).join(" "),
        ] as const;
      }),
    ),
  );
  for (const play of plays) play.player = names.get(play.player)!;
  return Response.json(report);
}
