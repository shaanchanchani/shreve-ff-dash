import type {
  NewsletterIssue,
  NewsletterTeam,
} from "../data/newsletter-2026-w14.ts";

export interface PlayoffMachineInput {
  /** Map of matchup.id ("M1".."M7") -> winning rosterId. */
  h2hWinners: Record<string, number>;
  /** Roster IDs projected to beat the Week 14 league median (target: 7). */
  medianWinners: number[];
  /** Optional explicit Week 14 score overrides or delta bonuses. */
  pfOverrides?: Record<number, number>;
}

export interface ProjectedStanding {
  team: NewsletterTeam;
  oldSeed: number;
  newSeed: number;
  seedDelta: number;
  finalWins: number;
  finalLosses: number;
  projectedPf: number;
  w14RecordLabel: "2–0" | "1–1" | "0–2";
  beatH2H: boolean;
  beatMedian: boolean;
  qualification: "bye" | "in" | "out";
}

export interface ProjectedBracket {
  bye1: ProjectedStanding;
  bye2: ProjectedStanding;
  qf1: [ProjectedStanding, ProjectedStanding]; // #3 vs #6
  qf2: [ProjectedStanding, ProjectedStanding]; // #4 vs #5
  firstOut: ProjectedStanding;
  eighthSeed: ProjectedStanding;
}

export interface PlayoffMachineResult {
  standings: ProjectedStanding[];
  bracket: ProjectedBracket;
  medianCount: number;
  isValidMedianCount: boolean;
  conflicts: string[];
}

export interface PlayoffPreset {
  id: "chalk" | "joey-miracle" | "bye-chaos" | "oscar-bye";
  label: string;
  shortLabel: string;
  tagline: string;
  input: PlayoffMachineInput;
}

export const PLAYOFF_MACHINE_PRESETS: PlayoffPreset[] = [
  {
    id: "chalk",
    label: "Chalk Favorites",
    shortLabel: "Chalk",
    tagline: "Top 6 seeds hold form; Rohan locks #2 Bye, Oscar locks #6.",
    input: {
      h2hWinners: {
        M4: 3, // Ben over Oscar
        M6: 9, // Zach over Joey
        M5: 10, // Rohan over Conner
        M1: 14, // Mike over Joe
        M2: 1, // Shaan over Trevor
        M3: 6, // Aidan over Charles
        M7: 13, // Ashwin over Joon
      },
      medianWinners: [9, 10, 14, 1, 3, 8, 6],
    },
  },
  {
    id: "joey-miracle",
    label: "Joey Miracle (#6)",
    shortLabel: "Joey #6",
    tagline: "Joey sweeps Zach (2–0) while Ben sweeps Oscar (0–2) → Joey steals #6!",
    input: {
      h2hWinners: {
        M4: 3, // Ben over Oscar
        M6: 11, // Joey over Zach
        M5: 10, // Rohan over Conner
        M1: 14, // Mike over Joe
        M2: 1, // Shaan over Trevor
        M3: 6, // Aidan over Charles
        M7: 13, // Ashwin over Joon
      },
      medianWinners: [11, 3, 10, 14, 1, 6, 9],
    },
  },
  {
    id: "bye-chaos",
    label: "Mike #2 Bye Chaos",
    shortLabel: "Bye Chaos",
    tagline: "Conner stuns Rohan (0–2) while Mike & Shaan go 2–0 → Mike grabs #2 Bye.",
    input: {
      h2hWinners: {
        M4: 3, // Ben over Oscar
        M6: 9, // Zach over Joey
        M5: 12, // Conner upsets Rohan
        M1: 14, // Mike over Joe
        M2: 1, // Shaan over Trevor
        M3: 6, // Aidan over Charles
        M7: 13, // Ashwin over Joon
      },
      medianWinners: [14, 1, 3, 9, 6, 8, 12],
    },
  },
  {
    id: "oscar-bye",
    label: "Oscar #2 Bye Heist",
    shortLabel: "Oscar #2",
    tagline: "4-way 18–10 logjam (Rohan 0–2, Mike/Shaan 1–1, Oscar 2–0) → Oscar wins PF tiebreak!",
    input: {
      h2hWinners: {
        M4: 8, // Oscar over Ben
        M6: 9, // Zach over Joey
        M5: 12, // Conner upsets Rohan
        M1: 7, // Joe upsets Mike
        M2: 5, // Trevor upsets Shaan
        M3: 6, // Aidan over Charles
        M7: 13, // Ashwin over Joon
      },
      medianWinners: [8, 14, 1, 9, 7, 5, 6],
    },
  },
];

export const getDefaultPlayoffMachineInput = (): PlayoffMachineInput => ({
  h2hWinners: { ...PLAYOFF_MACHINE_PRESETS[0].input.h2hWinners },
  medianWinners: [...PLAYOFF_MACHINE_PRESETS[0].input.medianWinners],
});

const round2 = (value: number) => Math.round(value * 100) / 100;

export const resolvePlayoffMachine = (
  issue: NewsletterIssue,
  input: PlayoffMachineInput,
): PlayoffMachineResult => {
  const medianSet = new Set(input.medianWinners);
  const h2hWinnerSet = new Set<number>();
  const conflicts: string[] = [];

  for (const matchup of issue.week14Matchups) {
    const winnerId = input.h2hWinners[matchup.id] ?? matchup.favoriteRosterId;
    const pair = [matchup.homeRosterId, matchup.awayRosterId];
    if (
      !pair.includes(winnerId) ||
      (!medianSet.has(winnerId) && pair.some((id) => medianSet.has(id)))
    ) {
      conflicts.push(matchup.id);
    }
    h2hWinnerSet.add(winnerId);
  }

  const weeksPlayed = Math.max(1, issue.weeklyMedians.length);

  const projected = issue.teams.map((team) => {
    const beatH2H = h2hWinnerSet.has(team.rosterId);
    const beatMedian = medianSet.has(team.rosterId);
    const week14Wins = (beatH2H ? 1 : 0) + (beatMedian ? 1 : 0);
    const week14Losses = 2 - week14Wins;

    const avg = team.pf / weeksPlayed;
    const week14Score =
      input.pfOverrides?.[team.rosterId] ??
      round2(avg + (beatMedian ? 8 : -8) + (beatH2H ? 3 : -3));

    const w14RecordLabel: ProjectedStanding["w14RecordLabel"] =
      week14Wins === 2 ? "2–0" : week14Wins === 1 ? "1–1" : "0–2";

    return {
      team,
      oldSeed: team.seed,
      finalWins: team.wins + week14Wins,
      finalLosses: team.losses + week14Losses,
      projectedPf: round2(team.pf + week14Score),
      w14RecordLabel,
      beatH2H,
      beatMedian,
    };
  });

  projected.sort(
    (left, right) =>
      right.finalWins - left.finalWins || right.projectedPf - left.projectedPf,
  );

  const standings: ProjectedStanding[] = projected.map((row, idx) => {
    const newSeed = idx + 1;
    const qualification: ProjectedStanding["qualification"] =
      newSeed <= 2 ? "bye" : newSeed <= 6 ? "in" : "out";
    return {
      ...row,
      newSeed,
      seedDelta: row.oldSeed - newSeed,
      qualification,
    };
  });

  return {
    standings,
    bracket: {
      bye1: standings[0],
      bye2: standings[1],
      qf1: [standings[2], standings[5]],
      qf2: [standings[3], standings[4]],
      firstOut: standings[6],
      eighthSeed: standings[7],
    },
    medianCount: medianSet.size,
    isValidMedianCount:
      medianSet.size === 7 &&
      [...medianSet].every((id) => issue.teams.some((t) => t.rosterId === id)),
    conflicts,
  };
};

export interface UnluckyContender {
  team: NewsletterTeam;
  gapFromLeader: number;
  week14Opponent: NewsletterTeam | null;
  opponentAvg: number;
}

export const getUnluckyRace = (
  issue: NewsletterIssue,
): UnluckyContender[] => {
  const byId = new Map(issue.teams.map((t) => [t.rosterId, t]));
  const opponentById = new Map<number, NewsletterTeam>();
  for (const m of issue.week14Matchups) {
    const home = byId.get(m.homeRosterId);
    const away = byId.get(m.awayRosterId);
    if (home && away) {
      opponentById.set(home.rosterId, away);
      opponentById.set(away.rosterId, home);
    }
  }

  const ordered = [...issue.teams]
    .filter((t) => t.simOdds.unluckyPct > 0 || t.pa >= 1580)
    .sort((a, b) => b.pa - a.pa);
  const maxPa = ordered[0]?.pa ?? 0;

  return ordered.map((team) => {
    const opp = opponentById.get(team.rosterId) ?? null;
    const oppAvg = opp
      ? round2(opp.pf / Math.max(1, opp.weeklyScores.length))
      : 0;
    return {
      team,
      gapFromLeader: round2(maxPa - team.pa),
      week14Opponent: opp,
      opponentAvg: oppAvg,
    };
  });
};

export interface TeamScoringSummary {
  avg: number;
  min: number;
  max: number;
  minWeek: number;
  maxWeek: number;
  efficiencyPct: number;
  stdev: number;
}

export const getTeamScoringSummary = (
  team: NewsletterTeam,
): TeamScoringSummary => {
  const scores = team.weeklyScores;
  const n = Math.max(1, scores.length);
  const avg = round2(team.pf / n);
  let min = scores[0] ?? 0;
  let max = scores[0] ?? 0;
  let minWeek = 1;
  let maxWeek = 1;

  scores.forEach((score, i) => {
    if (score < min) {
      min = score;
      minWeek = i + 1;
    }
    if (score > max) {
      max = score;
      maxWeek = i + 1;
    }
  });

  const mean = scores.reduce((sum, v) => sum + v, 0) / n;
  const variance =
    scores.reduce((sum, v) => sum + (v - mean) ** 2, 0) / Math.max(1, n - 1);
  const efficiencyPct =
    team.maxPf > 0 ? Math.round((team.pf / team.maxPf) * 1000) / 10 : 0;

  return {
    avg,
    min: round2(min),
    max: round2(max),
    minWeek,
    maxWeek,
    efficiencyPct,
    stdev: round2(Math.sqrt(variance)),
  };
};

export const formatScenarioShareText = (
  result: PlayoffMachineResult,
  label?: string,
): string => {
  const { bye1, bye2, qf1, qf2, firstOut } = result.bracket;
  const header = label
    ? `SHREVE WEEK 14 SCENARIO — ${label}`
    : "SHREVE WEEK 14 SCENARIO";

  const fmt = (row: ProjectedStanding) =>
    `#${row.newSeed} ${row.team.teamName} (${row.finalWins}–${row.finalLosses})`;

  return [
    header,
    `Byes: ${fmt(bye1)}, ${fmt(bye2)}`,
    `Week 15 QF1: ${fmt(qf1[0])} vs ${fmt(qf1[1])}`,
    `Week 15 QF2: ${fmt(qf2[0])} vs ${fmt(qf2[1])}`,
    `First Out: #7 ${firstOut.team.teamName} (${firstOut.finalWins}–${firstOut.finalLosses})`,
  ].join("\n");
};

export const formatTeamGuideShareText = (team: NewsletterTeam): string => {
  const lines = [
    `SHREVE WK 14 GUIDE — ${team.teamName} (${team.wins}–${team.losses}, #${team.seed})`,
    team.rootingGuide.headline,
    ...team.rootingGuide.rootFor.map((r) => `• Root for: ${r}`),
    ...(team.rootingGuide.lineupAlert ? [`⚠ ${team.rootingGuide.lineupAlert}`] : []),
  ];
  return lines.join("\n");
};
