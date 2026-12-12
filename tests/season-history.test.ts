import assert from "node:assert/strict";
import test from "node:test";
import {
  historyMedia,
  ownerSeasons,
  playerLog,
  starters,
} from "../src/lib/season-history.ts";
import type {
  HistoricalMatchup,
  HistoricalMatchupTeam,
  HistoricalPlayer,
  SeasonDescriptor,
} from "../src/types/history.ts";

const player = (
  id: number,
  position: string,
  points: number,
): HistoricalPlayer => ({
  id,
  name: "Player " + id,
  position,
  realPosition: "RB",
  points,
});
const side = (id: string, score: number): HistoricalMatchupTeam => ({
  ownerKey: id,
  ownerName: id,
  teamName: id,
  teamId: id,
  score,
  rosterUnavailable: false,
  waiverPoints: 0,
});
const game = (
  id: string,
  home: HistoricalMatchupTeam,
  away: HistoricalMatchupTeam,
  week = 1,
): HistoricalMatchup => ({
  id,
  week,
  seasonId: 2025,
  phase: "regular",
  label: "Game",
  home,
  away,
});
const field: SeasonDescriptor[] = [
  {
    seasonId: 2025,
    hasRosterData: true,
    teams: ["a", "b", "c", "d"].map((id) => side(id, 0)),
  },
];
const matchup = game("one", side("a", 100), side("b", 90));
const other = game("two", side("c", 110), side("d", 100));
const start = new Map([[2025, 15]]);

test("all-play baseline credits half a win for a tie and balances across the field", () => {
  const seasons = field[0].teams.map(
    (t) => ownerSeasons([matchup, other], t.ownerKey, field, start)[0],
  );
  assert.equal(seasons[0].expected, 0.5);
  assert.equal(seasons[0].actual, 1);
  assert.equal(seasons[0].weeks.length, 1);
  assert.equal(
    seasons.reduce((sum, s) => sum + s.actual - s.expected, 0),
    0,
  );
  const tie = game("tie", side("a", 100), side("b", 100));
  assert.equal(ownerSeasons([tie, other], "a", field, start)[0].actual, 0.5);
});

test("partial slates, duplicate opponents and postseason games stay out of schedule estimates", () => {
  const late = { ...matchup, id: "post", week: 15, phase: "playoffs" as const };
  const empty = game("future", side("a", 0), side("b", 0), 2);
  const season = ownerSeasons([matchup, late, empty], "a", field, start)[0];
  assert.equal(season.wins, 2);
  assert.equal(season.compared, 0);
  assert.equal(
    ownerSeasons(
      [matchup, { ...other, away: side("b", 105) }],
      "a",
      field,
      start,
    )[0].compared,
    0,
  );
  assert.equal(
    ownerSeasons([matchup, other, late], "a", field, start)[0].compared,
    1,
  );
});

test("season logs follow player IDs through slot changes, exclude bench and IR, and preserve negative points", () => {
  const a = {
    ...matchup,
    home: {
      ...matchup.home,
      roster: [
        player(1, "RB", 15.24),
        player(2, "IR", 50),
        player(3, "BN", 99),
        player(4, "DEF", -1),
      ],
    },
  };
  const b = game(
    "next",
    side("c", 109),
    {
      ...side("a", 100),
      roster: [
        player(1, "FLEX", 11.32),
        player(3, "Bench", 65),
        player(4, "DEF", 0),
      ],
    },
    2,
  );
  const log = playerLog(
    [a, b, a, { ...b, id: "previous", seasonId: 2024 }],
    "a",
    2025,
  );
  assert.equal(log.games, 2);
  assert.deepEqual(
    log.rows.map((line) => line.total),
    [26.56, -1],
  );
  assert.deepEqual(
    log.rows[0].games.map((g) => g.slot),
    ["FLEX", "RB"],
  );
  assert.deepEqual(
    log.rows[0].games.map((g) => g.opponent),
    ["c", "b"],
  );
});

test("missing, ambiguous, and invalid lineups are not counted as starters", () => {
  const one = player(1, "RB", 9);
  assert.equal(starters({ ...matchup.home, roster: [one, one] }), null);
  assert.equal(
    starters({ ...matchup.home, roster: [one], rosterUnavailable: true }),
    null,
  );
  assert.equal(
    starters({ ...matchup.home, roster: [player(1, "FLEX", NaN)] }),
    null,
  );
  assert.equal(playerLog([matchup], "a", 2025).missing, 1);
});

test("media falls back only on an unambiguous name and position match", () => {
  const p = player(1, "FLEX", 13);
  const next = { ...p, id: 99 };
  const archived = {
    ...matchup,
    home: { ...matchup.home, roster: [p, { ...p, id: 2 }] },
  };
  const single = historyMedia([archived], { "1": "headshot" });
  assert.equal(single(next), "headshot");
  assert.equal(single({ ...next, realPosition: "WR" }), undefined);
  const ambiguous = historyMedia([archived], { "1": "one", "2": "two" });
  assert.equal(ambiguous(next), undefined);
  assert.equal(ambiguous(p), "one");
  assert.match(
    single({ ...p, name: "Detroit Lions", position: "DEF" })!,
    /det\.png$/,
  );
});
