import assert from "node:assert/strict";
import test from "node:test";
import { applyReport, buildSeasonReport } from "../src/lib/season-report.ts";
import { buildPayoutLedger, survivorState } from "../src/lib/payout-model.ts";
import { getLongestCards } from "../src/lib/prize-calculations.ts";
import type { PrizeData } from "../src/types/prizes.ts";

const config = { season: 2026, league: "100", entries: { 1: "a", 2: "b" } };
const week = {
  week: 1,
  lineups: [
    {
      roster_id: 1,
      matchup_id: 1,
      starters: ["101", "NYJ", "0"],
      points: 103.35,
    },
    { roster_id: 2, matchup_id: 1, starters: ["102"], points: 105.18 },
  ],
  stats: {
    "101": { rush_td_lng: 19, pass_td_lng: 40 },
    "102": { rec_td_lng: 29 },
    "103": { rush_td_lng: 98 },
    NYJ: { pass_td_lng: 90 },
    "0": { rec_td_lng: 60 },
  },
};
const field: PrizeData = {
  standings: ["a", "b"].map((id, i) => ({
    seasonEntryId: id,
    teamName: i === 0 ? "Renamed" : "Visitors",
    wins: i,
    losses: 1 - i,
    ties: 0,
    pointsFor: 0,
  })),
  completedWeeks: 1,
  rules: {
    regularSeasonWeeks: 2,
    playoffTeamCount: 2,
    playoffByeCount: 0,
    medianWinEnabled: false,
  },
  survivorEliminations: [{ teamName: "Renamed", week: 1, score: 103.35 }],
  weeklyHighScores: [{ teamName: "Visitors", week: 1, score: 105.18 }],
  seasonHighScore: { teamName: "Visitors", week: 1, score: 105.18 },
  unluckyTeams: [{ teamName: "Renamed", rank: 1, pointsAgainst: 104.18 }],
};

test("only started players count, ignoring bench, defensive aggregates and empty slots", () => {
  const report = buildSeasonReport(config, [week], 2);
  const result = applyReport(field, report)!;
  assert.deepEqual(
    getLongestCards(result.touchdowns).map((c) => [
      c.data.yards,
      c.data.fantasy_owner,
    ]),
    [
      [19, "Renamed"],
      [29, "Visitors"],
      [40, "Renamed"],
    ],
  );
  assert.equal(result.data.unluckyTeams[0].pointsAgainst, 105.18);
  assert.equal(result.data.standings[0].pointsFor, 103.35);
  assert.equal(field.unluckyTeams[0].pointsAgainst, 104.18);
});

test("reports cannot silently drop weeks or merge unknown roster identities", () => {
  assert.throws(() => buildSeasonReport(config, [{ ...week, week: 2 }], 2));
  assert.throws(() =>
    buildSeasonReport(config, [{ ...week, lineups: week.lineups.slice(1) }], 2),
  );
  assert.throws(() => buildSeasonReport(config, [{ ...week, stats: {} }], 2));
  assert.throws(() =>
    buildSeasonReport({ ...config, entries: { 1: "a", 2: "a" } }, [week], 2),
  );
  const report = buildSeasonReport(config, [week], 2);
  assert.equal(
    applyReport({ ...field, standings: field.standings.slice(1) }, report),
    null,
  );
  assert.equal(
    applyReport({ ...field, completedWeeks: 2 }, report)?.data.standings[0]
      .pointsFor,
    0,
  );
});

test("a report omits provider IDs and rejects duplicate season entries", () => {
  const report = buildSeasonReport(
    { ...config, entries: { 1: "b", 2: "a" } },
    [week],
    2,
  );
  assert.deepEqual(Object.keys(report.totals), ["a", "b"]);
  assert.equal("league" in report, false);
  assert.equal("entries" in report, false);
  const duplicate = {
    ...field,
    standings: [...field.standings, field.standings[0]],
  };
  assert.equal(applyReport(duplicate, report), null);
});

test("postseason starters can take a TD lead without changing regular season totals", () => {
  const later = { ...week, week: 2, stats: { "102": { rush_td_lng: 72 } } };
  const report = buildSeasonReport(config, [week, later], 1);
  assert.equal(report.totals.a.pointsFor, 10335);
  assert.equal(report.leaders.longest_started_rushing_td?.[0].entry, "b");
  assert.equal(report.leaders.longest_started_rushing_td?.[0].week, 2);
});

test("a tied TD record across owners never settles arbitrarily", () => {
  const later = { ...week, week: 2, stats: { "102": { rush_td_lng: 19 } } };
  const report = buildSeasonReport(config, [week, later], 2);
  const result = applyReport(field, report)!.touchdowns
    .longest_started_rushing_td!;
  assert.equal(result.tied?.length, 1);
  assert.equal(result.fantasy_owner, undefined);
});

test("a spurious last elimination does not erase a settled survivor", () => {
  const data = {
    ...field,
    survivorEliminations: [
      ...field.survivorEliminations,
      { teamName: "Visitors", week: 2, score: 100 },
    ],
  };
  assert.deepEqual(survivorState(data).alive, ["Visitors"]);
  assert.equal(survivorState(data).eliminations.length, 1);
  assert.equal(data.survivorEliminations.length, 2);
  assert.ok(
    survivorState({
      ...data,
      survivorEliminations: [
        data.survivorEliminations[0],
        { ...data.survivorEliminations[1], week: 1 },
      ],
    }).poolExhausted,
  );
});

test("record leaders stay open until the final and unallocated dues are never awards", () => {
  const report = buildSeasonReport(config, [week], 2);
  const longestCards = getLongestCards(applyReport(field, report)!.touchdowns);
  const args = { seasonYear: 2026, prizeData: field, longestCards };
  const active = buildPayoutLedger(args);
  assert.equal(active.totalDecided, 20);
  assert.equal(
    active.openAwards.reduce((sum, line) => sum + line.count, 0),
    7,
  );
  assert.equal(
    active.openAwards.reduce((sum, line) => sum + line.amount * line.count, 0),
    300,
  );
  const final = buildPayoutLedger({
    ...args,
    prizeData: { ...field, completedWeeks: 2 },
    champion: "Visitors",
  });
  assert.equal(final.openAwards.length, 0);
  assert.equal(final.totalDecided, 320 - 10);
  const fullField = {
    ...field,
    standings: Array.from({ length: 14 }, (_, i) => ({
      ...field.standings[0],
      teamName: `Entry ${i}`,
    })),
    rules: { ...field.rules!, regularSeasonWeeks: 14 },
    survivorEliminations: [],
    weeklyHighScores: [],
  };
  const early = buildPayoutLedger({ ...args, prizeData: fullField });
  assert.equal(early.dues?.allocationPending, 260);
  assert.equal(
    early.openAwards.reduce((sum, line) => sum + line.count * line.amount, 0),
    440,
  );
});
