import assert from "node:assert/strict";
import test from "node:test";
import { NEWSLETTER_2026_W14 } from "../src/data/newsletter-2026-w14.ts";
import {
  PLAYOFF_MACHINE_PRESETS,
  formatScenarioShareText,
  getTeamScoringSummary,
  getUnluckyRace,
  resolvePlayoffMachine,
} from "../src/lib/newsletter-model.ts";

test("edition dataset has consistent 14-team, 13-week totals and matchups", () => {
  const { teams, weeklyMedians, week14Matchups, survivorEliminations, weeklyHighs, payoutSummary } =
    NEWSLETTER_2026_W14;

  assert.equal(teams.length, 14);
  assert.equal(weeklyMedians.length, 13);
  assert.equal(weeklyHighs.length, 13);
  assert.equal(survivorEliminations.length, 13);
  assert.equal(week14Matchups.length, 7);

  // Seeds 1..14 and unique rosterIds
  assert.deepEqual(
    teams.map((t) => t.seed),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
  );
  assert.equal(new Set(teams.map((t) => t.rosterId)).size, 14);

  // Cumulative score and W/L parity per team
  for (const team of teams) {
    assert.equal(team.weeklyScores.length, 13);
    assert.equal(team.weeklyRanks.length, 13);
    assert.equal(team.weeklyH2H.length, 13);
    assert.equal(team.weeklyMed.length, 13);
    assert.equal(team.h2hWins + team.medWins, team.wins);
    assert.equal(team.h2hLosses + team.medLosses, team.losses);
    assert.equal(team.wins + team.losses, 26);

    const sumScores = team.weeklyScores.reduce((acc, s) => acc + s, 0);
    assert.ok(
      Math.abs(sumScores - team.pf) < 0.05,
      `${team.teamName}: sum ${sumScores} !== pf ${team.pf}`,
    );
  }

  // Every week 1..13 forms a valid 1..14 rank permutation
  for (let w = 0; w < 13; w++) {
    const ranks = teams.map((t) => t.weeklyRanks[w]).sort((a, b) => a - b);
    assert.deepEqual(ranks, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
  }

  // Week 14 matchups cover all 14 teams once
  const matchupRids = week14Matchups.flatMap((m) => [
    m.homeRosterId,
    m.awayRosterId,
  ]);
  assert.equal(new Set(matchupRids).size, 14);

  // Week 13 0.06 cliff around 99.87 median
  const zach = teams.find((t) => t.teamName === "I love Gais")!;
  const oscar = teams.find((t) => t.teamName === "(Josh) Block Party")!;
  assert.equal(zach.weeklyScores[12], 99.9);
  assert.equal(oscar.weeklyScores[12], 99.84);
  assert.ok(zach.weeklyScores[12] > NEWSLETTER_2026_W14.week13Median);
  assert.ok(oscar.weeklyScores[12] < NEWSLETTER_2026_W14.week13Median);

  // Survivor left only Mike
  const outIds = new Set(survivorEliminations.map((e) => e.rosterId));
  const survivors = teams.filter((t) => !outIds.has(t.rosterId));
  assert.equal(survivors.length, 1);
  assert.equal(survivors[0].rosterId, NEWSLETTER_2026_W14.survivorWinnerRosterId);
  assert.equal(survivors[0].teamName, "Mike");

  // Payout ledger sums match
  const settledSum = payoutSummary.settledRows.reduce(
    (sum, r) => sum + r.decidedAmount,
    0,
  );
  assert.equal(settledSum, payoutSummary.decidedTotal);
  assert.equal(settledSum, 140);
});

test("playoff machine presets produce exact expected seeds and bracket swaps", () => {
  const byPreset = new Map(
    PLAYOFF_MACHINE_PRESETS.map((p) => [
      p.id,
      resolvePlayoffMachine(NEWSLETTER_2026_W14, p.input),
    ]),
  );

  for (const [id, result] of byPreset) {
    assert.equal(result.medianCount, 7, `${id} should have 7 median winners`);
    assert.equal(result.isValidMedianCount, true);
    assert.equal(result.standings.length, 14);
    assert.equal(result.bracket.bye1.team.teamName, "I love Gais");
  }

  const chalk = byPreset.get("chalk")!;
  assert.equal(chalk.bracket.bye2.team.teamName, "Ra(w) Christian Love");
  assert.equal(chalk.bracket.qf1[1].team.teamName, "(Josh) Block Party");
  assert.equal(chalk.bracket.firstOut.team.teamName, "Thieneman Square");
  assert.equal(chalk.bracket.firstOut.finalWins, 16);
  assert.equal(chalk.bracket.eighthSeed.team.teamName, "joeylovee");
  assert.equal(chalk.bracket.eighthSeed.finalWins, 15);

  const joeyMiracle = byPreset.get("joey-miracle")!;
  assert.equal(joeyMiracle.bracket.qf1[1].team.teamName, "joeylovee");
  assert.equal(joeyMiracle.bracket.qf1[1].finalWins, 17);
  assert.equal(joeyMiracle.bracket.firstOut.team.teamName, "(Josh) Block Party");

  const byeChaos = byPreset.get("bye-chaos")!;
  assert.equal(byeChaos.bracket.bye2.team.teamName, "Mike");
  assert.equal(
    byeChaos.standings.find((r) => r.team.teamName === "Ra(w) Christian Love")
      ?.newSeed,
    5,
  );

  const oscarBye = byPreset.get("oscar-bye")!;
  assert.equal(oscarBye.bracket.bye2.team.teamName, "(Josh) Block Party");
  assert.equal(oscarBye.bracket.bye2.finalWins, 18);

  const text = formatScenarioShareText(joeyMiracle, "Joey Miracle");
  assert.match(text, /#6 joeylovee \(17–11\)/);
  assert.match(text, /First Out: #7 \(Josh\) Block Party/);
});

test("unlucky race and team scoring summary return accurate extrema", () => {
  const unlucky = getUnluckyRace(NEWSLETTER_2026_W14);
  assert.equal(unlucky[0].team.teamName, "Extra Chromahomes");
  assert.equal(unlucky[0].gapFromLeader, 0);
  const oscarEntry = unlucky.find(
    (u) => u.team.teamName === "(Josh) Block Party",
  );
  assert.ok(oscarEntry);
  assert.equal(oscarEntry.team.simOdds.unluckyPct, 37.1);

  const aidan = NEWSLETTER_2026_W14.teams.find(
    (t) => t.teamName === "Thieneman Square",
  )!;
  const summary = getTeamScoringSummary(aidan);
  assert.equal(summary.max, 181.02);
  assert.equal(summary.maxWeek, 12);
  assert.equal(summary.min, 72.82);
  assert.equal(summary.minWeek, 13);
});

test("a valid median count can still contradict the chosen matchup winner", () => {
  const issue = NEWSLETTER_2026_W14;
  for (const preset of PLAYOFF_MACHINE_PRESETS) {
    assert.deepEqual(resolvePlayoffMachine(issue, preset.input).conflicts, []);
  }
  const chalk = PLAYOFF_MACHINE_PRESETS[0].input;
  const target = issue.week14Matchups.find(
    (m) =>
      chalk.medianWinners.includes(m.homeRosterId) !==
      chalk.medianWinners.includes(m.awayRosterId),
  )!;
  const loser =
    target.homeRosterId === chalk.h2hWinners[target.id]
      ? target.awayRosterId
      : target.homeRosterId;
  const impossible = resolvePlayoffMachine(issue, {
    ...chalk,
    h2hWinners: { ...chalk.h2hWinners, [target.id]: loser },
  });
  assert.equal(impossible.isValidMedianCount, true);
  assert.deepEqual(impossible.conflicts, [target.id]);
  assert.equal(
    resolvePlayoffMachine(issue, {
      ...chalk,
      medianWinners: chalk.medianWinners.slice(1),
    }).isValidMedianCount,
    false,
  );
});
