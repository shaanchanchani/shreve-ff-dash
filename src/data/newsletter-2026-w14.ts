export type GameResult = "W" | "L" | "T";

export interface TeamConditionalOdds {
  po: number;
  bye: number;
}

export interface TeamSimOdds {
  playoffPct: number;
  byePct: number;
  /** Probability (%) of finishing in seeds #1 through #8 (length 8). */
  seedDist: [number, number, number, number, number, number, number, number];
  conditional: {
    twoZero: TeamConditionalOdds;
    oneOne: TeamConditionalOdds;
    zeroTwo: TeamConditionalOdds;
  };
  unluckyPct: number;
}

export interface TeamRootingGuide {
  statusLabel: string;
  headline: string;
  summary: string;
  rootFor: string[];
  rootAgainst: string[];
  lineupAlert?: string;
}

export interface NewsletterTeam {
  rosterId: number;
  seed: number;
  teamName: string;
  ownerName: string;
  shortName: string;
  handle: string;
  logoURL: string | null;
  wins: number;
  losses: number;
  ties: number;
  pf: number;
  pa: number;
  maxPf: number;
  faabLeft: number;
  streak: string;
  weeklyScores: number[];
  weeklyRanks: number[];
  weeklyH2H: GameResult[];
  weeklyMed: GameResult[];
  h2hWins: number;
  h2hLosses: number;
  medWins: number;
  medLosses: number;
  pastTitleYears: number[];
  arcNote: string;
  simOdds: TeamSimOdds;
  rootingGuide: TeamRootingGuide;
}

export interface NewsletterMatchup {
  id: string;
  matchupId: number;
  homeRosterId: number;
  awayRosterId: number;
  favoriteRosterId: number;
  tag: string;
  stakes: string;
  week1Score: string;
  allTimeH2H: string;
  tnfPlayers: string[];
  byeNotes: string[];
  alertNotes: string[];
  lineupNote?: string;
}

export interface Week13ResultPair {
  teamAId: number;
  scoreA: number;
  teamBId: number;
  scoreB: number;
}

export interface SurvivorEliminationEntry {
  week: number;
  rosterId: number;
  teamName: string;
  score: number;
}

export interface WeeklyHighEntry {
  week: number;
  rosterId: number;
  teamName: string;
  score: number;
}

export interface SeasonHighDetail {
  teamName: string;
  ownerName: string;
  rosterId: number;
  week: number;
  score: number;
  holdPct: number;
  topPlayers: Array<{
    name: string;
    position: string;
    team: string;
    points: number;
  }>;
}

export interface SeasonTrade {
  week: number;
  summary: string;
}

export interface SettledPayoutRow {
  rosterId: number;
  teamName: string;
  ownerName: string;
  decidedAmount: number;
  items: string[];
}

export interface NewsletterIssue {
  volume: string;
  issueNumber: number;
  seasonYear: number;
  weekNumber: number;
  title: string;
  publishDate: string;
  tnfKickoff: string;
  byeTeams: string[];
  formatSummary: string;
  week13Median: number;
  weeklyMedians: number[];
  teams: NewsletterTeam[];
  week14Matchups: NewsletterMatchup[];
  week13Results: Week13ResultPair[];
  survivorEliminations: SurvivorEliminationEntry[];
  survivorWinnerRosterId: number;
  weeklyHighs: WeeklyHighEntry[];
  seasonHigh: SeasonHighDetail;
  trades: SeasonTrade[];
  payoutSummary: {
    decidedTotal: number;
    trackedTotal: number;
    expectedDues: number;
    pendingAllocation: number;
    longestTdNote: string;
    settledRows: SettledPayoutRow[];
  };
  convexLagNote: string;
}

export const NEWSLETTER_2026_W14: NewsletterIssue = {
  volume: "Vol. V · Issue 14",
  issueNumber: 14,
  seasonYear: 2026,
  weekNumber: 14,
  title: "The Week 14 Playoff Brief",
  publishDate: "Dec 10, 2026",
  tnfKickoff: "MIN @ NE · Thu 7:15 PM CT",
  byeTeams: ["ARI", "DAL"],
  formatSummary:
    "14 teams · Top 6 playoffs (Wks 15–17) · 2 games/wk (H2H + Median) · PF tiebreaker",
  week13Median: 99.87,
  weeklyMedians: [
    132.11, 116.55, 120.75, 123.8, 120.7, 104.52, 116.91, 121.0, 112.23, 117.6,
    112.41, 115.01, 99.87,
  ],
  teams: [
    {
      rosterId: 9,
      seed: 1,
      teamName: "I love Gais",
      ownerName: "Zach Noller",
      shortName: "Zach",
      handle: "zachnoller",
      logoURL: "https://sleepercdn.com/avatars/606d244b462b0b9e22a1a2066e8c6b45",
      wins: 21,
      losses: 5,
      ties: 0,
      pf: 1553.18,
      pa: 1447.08,
      maxPf: 1715.36,
      faabLeft: 58,
      streak: "4W",
      weeklyScores: [
        102.56, 120.18, 123.34, 126.26, 144.14, 108.7, 143.42, 125.1, 114.58,
        111.14, 104.0, 129.86, 99.9,
      ],
      weeklyRanks: [13, 10, 8, 4, 2, 2, 1, 1, 1, 1, 1, 1, 1],
      weeklyH2H: ["L", "W", "W", "W", "W", "W", "W", "W", "W", "L", "W", "W", "W"],
      weeklyMed: ["L", "W", "W", "W", "W", "W", "W", "W", "W", "L", "L", "W", "W"],
      h2hWins: 11,
      h2hLosses: 2,
      medWins: 10,
      medLosses: 3,
      pastTitleYears: [],
      arcNote: "0–2 in W1 (#13) → 16 straight wins → #1 for 7 straight weeks.",
      simOdds: {
        playoffPct: 100,
        byePct: 100,
        seedDist: [100, 0, 0, 0, 0, 0, 0, 0],
        conditional: {
          twoZero: { po: 100, bye: 100 },
          oneOne: { po: 100, bye: 100 },
          zeroTwo: { po: 100, bye: 100 },
        },
        unluckyPct: 0,
      },
      rootingGuide: {
        statusLabel: "Clinched #1 & Bye",
        headline: "Locked into #1 and resting in Week 15 — pure kingmaker.",
        summary:
          "At 21–5 (3 games clear with 2 left), nothing in Week 14 can knock you off the #1 line. You face #7 joeylovee in a Week 1 rematch (Joey beat you 138.70–102.56 then) and decide whether Joey gets a shot at #6.",
        rootFor: [
          "Healthy Sunday for Ja’Marr Chase, Bucky Irving & Aaron Jones Sr. (TNF tonight)",
          "Keep Joey out or pick your preferred Week 16 semifinal opponent",
        ],
        rootAgainst: [
          "Injury luck — Week 16 is all that matters now",
        ],
      },
    },
    {
      rosterId: 10,
      seed: 2,
      teamName: "Ra(w) Christian Love",
      ownerName: "Rohan Mudugere",
      shortName: "Rohan",
      handle: "RohanMudugere",
      logoURL: "https://sleepercdn.com/avatars/d55d1f7075eda01948318de4af616075",
      wins: 18,
      losses: 8,
      ties: 0,
      pf: 1625.44,
      pa: 1503.46,
      maxPf: 1777.74,
      faabLeft: 13,
      streak: "5W",
      weeklyScores: [
        146.7, 123.26, 89.08, 91.08, 120.84, 122.54, 110.26, 134.8, 154.28,
        166.9, 135.72, 124.62, 105.36,
      ],
      weeklyRanks: [2, 2, 7, 9, 7, 5, 6, 7, 5, 4, 5, 5, 2],
      weeklyH2H: ["W", "W", "L", "L", "W", "W", "L", "L", "W", "W", "L", "W", "W"],
      weeklyMed: ["W", "W", "L", "L", "W", "W", "L", "W", "W", "W", "W", "W", "W"],
      h2hWins: 8,
      h2hLosses: 5,
      medWins: 10,
      medLosses: 3,
      pastTitleYears: [2022],
      arcNote: "Sank to #9 in W4, then traded for CMC & Pickens in W8 to climb to #2.",
      simOdds: {
        playoffPct: 100,
        byePct: 61.8,
        seedDist: [0, 61.8, 8.2, 13.8, 13.5, 2.7, 0, 0],
        conditional: {
          twoZero: { po: 100, bye: 100 },
          oneOne: { po: 100, bye: 9.4 },
          zeroTwo: { po: 100, bye: 0.1 },
        },
        unluckyPct: 0,
      },
      rootingGuide: {
        statusLabel: "Playoffs Clinched · Controls #2 Bye",
        headline: "Go 2–0 vs. fndanks and the Week 15 bye is yours outright.",
        summary:
          "You have already clinched a top-6 berth and sit one game ahead of the 17–9 trio. A 2–0 locks #2 regardless of score; at 1–1 you lose PF tiebreaks to both Mike (+42.48) and Shaan (+8.92).",
        rootFor: [
          "Beat #11 fndanks AND top the Week 14 median (note: George Pickens is on DAL bye)",
          "jdewane04 upsetting Mike, Wet Rag upsetting Shaan, Block Party upsetting Ben",
        ],
        rootAgainst: [
          "Mike or Shaan going 2–0 if you slip to 1–1",
        ],
      },
    },
    {
      rosterId: 14,
      seed: 3,
      teamName: "Mike",
      ownerName: "Michael Solmos",
      shortName: "Mike",
      handle: "michaelsolmos",
      logoURL: null,
      wins: 17,
      losses: 9,
      ties: 0,
      pf: 1667.92,
      pa: 1490.18,
      maxPf: 1854.18,
      faabLeft: 0,
      streak: "2L",
      weeklyScores: [
        123.1, 140.48, 141.44, 133.32, 120.36, 142.76, 125.52, 93.26, 109.88,
        165.36, 134.1, 140.82, 97.52,
      ],
      weeklyRanks: [8, 4, 1, 1, 3, 3, 3, 3, 4, 3, 2, 2, 3],
      weeklyH2H: ["W", "W", "W", "W", "L", "W", "W", "L", "L", "W", "W", "W", "L"],
      weeklyMed: ["L", "W", "W", "W", "L", "W", "W", "L", "L", "W", "W", "W", "L"],
      h2hWins: 9,
      h2hLosses: 4,
      medWins: 8,
      medLosses: 5,
      pastTitleYears: [],
      arcNote: "Led league in W3–W4, Survivor champ in W13; #2 in PF (1667.92).",
      simOdds: {
        playoffPct: 100,
        byePct: 26.5,
        seedDist: [0, 26.5, 41.6, 11.7, 14.9, 5.2, 0, 0],
        conditional: {
          twoZero: { po: 100, bye: 38.9 },
          oneOne: { po: 100, bye: 0.5 },
          zeroTwo: { po: 100, bye: 0 },
        },
        unluckyPct: 0,
      },
      rootingGuide: {
        statusLabel: "Survivor Champ · >99.9% PO",
        headline: "Survivor trophy secured; chase 2–0 + Rohan slip for #2 Bye.",
        summary:
          "With a +116.36 PF cushion over #7 Joey, you are locked into the playoffs in every realistic outcome. Go 2–0 vs. jdewane04 (who just dropped 154.16!) and hope fndanks or the median trips up Rohan.",
        rootFor: [
          "Mike 2–0 vs. jdewane04 (watch Malik Nabers [Q] status)",
          "fndanks upsetting Rohan OR Rohan finishing below the Week 14 median",
        ],
        rootAgainst: [
          "Shaan outscoring you by >33.56 pts in a shared 2–0 race",
        ],
      },
    },
    {
      rosterId: 1,
      seed: 4,
      teamName: "shaanc3",
      ownerName: "Shaan Chanchani",
      shortName: "Shaan",
      handle: "shaanc3",
      logoURL: "https://sleepercdn.com/avatars/f45fe347a8d39d219fb4706d49de2094",
      wins: 17,
      losses: 9,
      ties: 0,
      pf: 1634.36,
      pa: 1614.84,
      maxPf: 1761.6,
      faabLeft: 62,
      streak: "1W",
      weeklyScores: [
        139.86, 94.3, 141.34, 127.08, 175.78, 131.2, 124.62, 145.1, 135.82,
        98.24, 102.04, 115.02, 103.96,
      ],
      weeklyRanks: [4, 9, 6, 3, 1, 1, 2, 2, 2, 2, 3, 4, 4],
      weeklyH2H: ["W", "L", "W", "W", "W", "W", "L", "W", "L", "W", "L", "L", "L"],
      weeklyMed: ["W", "L", "W", "W", "W", "W", "W", "W", "W", "L", "L", "W", "W"],
      h2hWins: 7,
      h2hLosses: 6,
      medWins: 10,
      medLosses: 3,
      pastTitleYears: [2023],
      arcNote: "Held #1–#2 from W5–W10 (10–3 vs median); lost 3 of last 4 H2H.",
      simOdds: {
        playoffPct: 100,
        byePct: 8.2,
        seedDist: [0, 8.2, 27.1, 26.8, 26.8, 11.2, 0, 0],
        conditional: {
          twoZero: { po: 100, bye: 15.1 },
          oneOne: { po: 100, bye: 0.1 },
          zeroTwo: { po: 100, bye: 0 },
        },
        unluckyPct: 21.6,
      },
      rootingGuide: {
        statusLabel: ">99.9% PO · Live for #2 Bye & Unlucky",
        headline: "Virtually locked for playoffs; needs 2–0 + Rohan & Mike stumbles for #2.",
        summary:
          "You own +82.80 PF over #7 Joey and sit 10–3 vs the median despite 7–6 H2H luck. Go 2–0 vs. Wet Rag (10L skid) while hoping Rohan goes <=1–1 and Mike goes <=1–1 (or you outscore Mike by >33.56).",
        rootFor: [
          "shaanc3 2–0 vs. Wet Rag (watch [Q] tags on Bowers, Swift, Watson, Tuten)",
          "fndanks over Rohan AND jdewane04 over Mike",
        ],
        rootAgainst: [
          "Rohan going 2–0 (closes the #2 Bye door immediately)",
        ],
      },
    },
    {
      rosterId: 3,
      seed: 5,
      teamName: "bvelasco24",
      ownerName: "Ben Velasco",
      shortName: "Ben",
      handle: "bvelasco24",
      logoURL: "https://sleepercdn.com/avatars/b3338675f635c2c1f42b469621d38ec6",
      wins: 17,
      losses: 9,
      ties: 0,
      pf: 1607.92,
      pa: 1531.26,
      maxPf: 1722.16,
      faabLeft: 11,
      streak: "6W",
      weeklyScores: [
        157.76, 112.92, 135.56, 103.12, 146.2, 83.5, 123.22, 143.06, 87.36,
        117.54, 116.86, 137.44, 143.38,
      ],
      weeklyRanks: [1, 7, 9, 10, 8, 9, 7, 5, 7, 8, 7, 6, 5],
      weeklyH2H: ["W", "L", "L", "L", "W", "L", "W", "W", "W", "W", "W", "W", "W"],
      weeklyMed: ["W", "L", "W", "L", "W", "L", "W", "W", "L", "L", "W", "W", "W"],
      h2hWins: 9,
      h2hLosses: 4,
      medWins: 8,
      medLosses: 5,
      pastTitleYears: [2025],
      arcNote: "Defending champ sat #10 in W4; 6-game win streak surged to #5 (93.4% eff).",
      simOdds: {
        playoffPct: 97.8,
        byePct: 2.2,
        seedDist: [0, 2.2, 12.1, 21.8, 20.6, 41.2, 2.2, 0],
        conditional: {
          twoZero: { po: 100, bye: 5.5 },
          oneOne: { po: 100, bye: 0 },
          zeroTwo: { po: 92.8, bye: 0 },
        },
        unluckyPct: 0,
      },
      rootingGuide: {
        statusLabel: "97.8% PO · Game of the Week",
        headline: "Win one game (1–1) vs. Block Party and you clinch — swap Trey McBride!",
        summary:
          "You lead the league in efficiency (93.4%) and ride a 6-game streak into your showdown with Oscar. 1–1 guarantees playoffs; you only miss if you go 0–2 AND Joey goes 2–0 AND outscores you by >56.36.",
        rootFor: [
          "1–1 or 2–0 vs. (Josh) Block Party (extends streak + outside shot at #2 Bye)",
          "Zach beating Joey (immediately locks your bracket spot)",
        ],
        rootAgainst: [
          "0–2 collapse paired with a 150+ explosion from Joey",
        ],
        lineupAlert:
          "BYE ALERT: Trey McBride (TE, ARI) is currently in your starting TE slot.",
      },
    },
    {
      rosterId: 8,
      seed: 6,
      teamName: "(Josh) Block Party",
      ownerName: "Oscar Morales",
      shortName: "Oscar",
      handle: "oscarmorales",
      logoURL: "https://sleepercdn.com/avatars/a35ab818736090856c4aa183d5e98181",
      wins: 16,
      losses: 10,
      ties: 0,
      pf: 1696.94,
      pa: 1610.92,
      maxPf: 1866.74,
      faabLeft: 8,
      streak: "2L",
      weeklyScores: [
        112.86, 127.38, 117.78, 172.82, 102.1, 103.36, 139.48, 135.38, 143.04,
        164.56, 145.2, 133.14, 99.84,
      ],
      weeklyRanks: [11, 8, 11, 7, 11, 11, 9, 8, 6, 6, 4, 3, 6],
      weeklyH2H: ["L", "W", "L", "W", "L", "L", "W", "W", "W", "W", "W", "W", "L"],
      weeklyMed: ["L", "W", "L", "W", "L", "L", "W", "W", "W", "W", "W", "W", "L"],
      h2hWins: 8,
      h2hLosses: 5,
      medWins: 8,
      medLosses: 5,
      pastTitleYears: [2024],
      arcNote: "#1 in PF (1696.94); won 12 straight before 0.06-pt W13 median heartbreak.",
      simOdds: {
        playoffPct: 88.7,
        byePct: 1.3,
        seedDist: [0, 1.3, 11.0, 25.9, 24.2, 26.3, 11.3, 0],
        conditional: {
          twoZero: { po: 100, bye: 2.7 },
          oneOne: { po: 100, bye: 0 },
          zeroTwo: { po: 54.6, bye: 0 },
        },
        unluckyPct: 37.1,
      },
      rootingGuide: {
        statusLabel: "88.7% PO · #1 PF · Unlucky Favorite",
        headline: "One win (1–1) locks you in; 0–2 opens the door for Joey.",
        summary:
          "You lead all 14 teams in Points For (1696.94, +145.38 on Joey) — meaning you win every tiebreaker at 17–11. Just avoid an 0–2 loss to Ben, or root for Zach to handle Joey. Even at 16–10 you are the 37.1% favorite for the $10 Unlucky Award.",
        rootFor: [
          "1–1 or 2–0 vs. bvelasco24 (MIN DEF starts tonight; CeeDee Lamb on DAL bye)",
          "Zach beating Joey (locks your playoff berth even at 0–2)",
        ],
        rootAgainst: [
          "Ben + Week 14 median sweeping you while Joey goes 2–0",
        ],
      },
    },
    {
      rosterId: 11,
      seed: 7,
      teamName: "joeylovee",
      ownerName: "Joey Love",
      shortName: "Joey",
      handle: "joeylovee",
      logoURL: "https://sleepercdn.com/avatars/8eb8f8bf999945d523f2c4033f70473e",
      wins: 15,
      losses: 11,
      ties: 0,
      pf: 1551.56,
      pa: 1467.88,
      maxPf: 1668.92,
      faabLeft: 74,
      streak: "2W",
      weeklyScores: [
        138.7, 153.48, 118.16, 109.02, 137.02, 138.88, 111.2, 96.88, 123.82,
        126.16, 106.84, 79.82, 111.58,
      ],
      weeklyRanks: [5, 1, 3, 8, 4, 4, 4, 4, 3, 5, 6, 8, 7],
      weeklyH2H: ["W", "W", "L", "L", "W", "W", "W", "W", "W", "L", "L", "L", "W"],
      weeklyMed: ["W", "W", "L", "L", "W", "W", "L", "L", "W", "W", "L", "L", "W"],
      h2hWins: 8,
      h2hLosses: 5,
      medWins: 7,
      medLosses: 6,
      pastTitleYears: [],
      arcNote: "Spent W5–W11 inside Top 6 before a W10–W12 skid pushed him to #7.",
      simOdds: {
        playoffPct: 13.5,
        byePct: 0,
        seedDist: [0, 0, 0, 0, 0, 13.5, 48.9, 37.6],
        conditional: {
          twoZero: { po: 31.4, bye: 0 },
          oneOne: { po: 0, bye: 0 },
          zeroTwo: { po: 0, bye: 0 },
        },
        unluckyPct: 0,
      },
      rootingGuide: {
        statusLabel: "13.5% PO · Bubble #7",
        headline: "Must go 2–0 vs. #1 Zach AND need Ben to sweep Oscar (or score +56.4 over Ben).",
        summary:
          "You beat Zach 138.70–102.56 in Week 1, and you have to repeat that feat while beating the median (17–11). Because Oscar leads you by +145.38 PF, your clean path is Oscar going 0–2 vs. Ben — or you outscoring an 0–2 Ben by >56.36.",
        rootFor: [
          "joeylovee 2–0 vs. I love Gais (watch [Q] tags on Mike Evans & Parker Washington)",
          "bvelasco24 + top-7 median scores knocking Oscar to 0–2 (16–12)",
        ],
        rootAgainst: [
          "Oscar winning either his H2H vs. Ben or beating the Week 14 median",
        ],
      },
    },
    {
      rosterId: 6,
      seed: 8,
      teamName: "Thieneman Square",
      ownerName: "Aidan Boyle",
      shortName: "Aidan",
      handle: "boilgibbs",
      logoURL: "https://sleepercdn.com/avatars/b7996a0979b975ad01502d6481d988f7",
      wins: 14,
      losses: 12,
      ties: 0,
      pf: 1596.4,
      pa: 1505.68,
      maxPf: 1764.9,
      faabLeft: 17,
      streak: "2L",
      weeklyScores: [
        144.74, 129.28, 115.16, 128.08, 106.02, 105.68, 122.62, 127.1, 100.8,
        150.92, 112.16, 181.02, 72.82,
      ],
      weeklyRanks: [3, 3, 5, 2, 5, 7, 5, 6, 8, 7, 8, 7, 8],
      weeklyH2H: ["W", "L", "W", "W", "L", "L", "L", "L", "W", "L", "W", "W", "L"],
      weeklyMed: ["W", "W", "L", "W", "L", "W", "W", "W", "L", "W", "L", "W", "L"],
      h2hWins: 6,
      h2hLosses: 7,
      medWins: 8,
      medLosses: 5,
      pastTitleYears: [],
      arcNote: "Dropped season-high 181.02 in W12, then fell to 72.82 in W13 (knocked out of Survivor).",
      simOdds: {
        playoffPct: 0.05,
        byePct: 0,
        seedDist: [0, 0, 0, 0, 0, 0.05, 37.6, 62.4],
        conditional: {
          twoZero: { po: 0.1, bye: 0 },
          oneOne: { po: 0, bye: 0 },
          zeroTwo: { po: 0, bye: 0 },
        },
        unluckyPct: 0,
      },
      rootingGuide: {
        statusLabel: "<0.1% Miracle · Season High Leader ($25)",
        headline: "Needs a 100.55+ pt Week 14 swing over Oscar + Joey stumbling.",
        summary:
          "Five teams already sit at 17+ wins, so you can only tie #6 Oscar at 16–12. You need: Aidan 2–0 + Oscar 0–2 + Joey <= 1–1 + Aidan outscoring Oscar by >100.54 in Week 14 alone. Meanwhile your 181.02 Season High has a 94.7% chance to hold ($25).",
        rootFor: [
          "Repeat W12 fireworks vs. yungxanh0e + everyone under 181.02 all week",
          "Zach beating Joey AND Ben shutting down Oscar",
        ],
        rootAgainst: [
          "Anyone exploding past 181.02 in Week 14",
        ],
      },
    },
    {
      rosterId: 13,
      seed: 9,
      teamName: "Extra Chromahomes",
      ownerName: "Ashwin Thampi",
      shortName: "Ashwin",
      handle: "ushywushy",
      logoURL: "https://sleepercdn.com/avatars/4aec3c0a1a5ae6ab8bea171433e4cf23",
      wins: 9,
      losses: 17,
      ties: 0,
      pf: 1461.8,
      pa: 1628.82,
      maxPf: 1669.94,
      faabLeft: 84,
      streak: "6L",
      weeklyScores: [
        114.26, 107.64, 142.68, 126.08, 127.56, 133.1, 97.72, 97.18, 94.66,
        117.66, 99.06, 115.0, 89.2,
      ],
      weeklyRanks: [10, 12, 10, 11, 10, 6, 8, 10, 9, 9, 9, 9, 9],
      weeklyH2H: ["L", "L", "W", "L", "W", "W", "L", "W", "L", "L", "L", "L", "L"],
      weeklyMed: ["L", "L", "W", "W", "W", "W", "L", "L", "L", "W", "L", "L", "L"],
      h2hWins: 4,
      h2hLosses: 9,
      medWins: 5,
      medLosses: 8,
      pastTitleYears: [],
      arcNote: "Briefly #6 in W6; 6-game slide left him eliminated but leading Unlucky ($10).",
      simOdds: {
        playoffPct: 0,
        byePct: 0,
        seedDist: [0, 0, 0, 0, 0, 0, 0, 0],
        conditional: {
          twoZero: { po: 0, bye: 0 },
          oneOne: { po: 0, bye: 0 },
          zeroTwo: { po: 0, bye: 0 },
        },
        unluckyPct: 31.0,
      },
      rootingGuide: {
        statusLabel: "Eliminated · #1 in Unlucky PA (31.0%)",
        headline: "Defend the $10 Unlucky Award (+13.98 PA lead) against Shaan & Oscar.",
        summary:
          "Last year’s runner-up is eliminated from playoffs, but leads the league in Points Against (1628.82). You face Joonyeoup (102.4 avg), so you need Joon to pop off while Wet Rag and Ben stay modest against Shaan and Oscar.",
        rootFor: [
          "Justin Jefferson & Joonyeoup putting up 135+ against you for PA protection",
        ],
        rootAgainst: [
          "Ben dropping 140+ on Oscar (who sits just 17.90 PA behind you)",
        ],
      },
    },
    {
      rosterId: 4,
      seed: 10,
      teamName: "yungxanh0e",
      ownerName: "Charles McCann",
      shortName: "Charles",
      handle: "yungxanh0e",
      logoURL: "https://sleepercdn.com/avatars/d55d1f7075eda01948318de4af616075",
      wins: 9,
      losses: 17,
      ties: 0,
      pf: 1414.52,
      pa: 1587.32,
      maxPf: 1655.26,
      faabLeft: 81,
      streak: "2W",
      weeklyScores: [
        137.3, 92.26, 91.24, 108.46, 133.24, 100.02, 83.22, 102.9, 123.3,
        141.52, 117.8, 78.64, 104.62,
      ],
      weeklyRanks: [7, 11, 12, 13, 12, 13, 13, 13, 13, 13, 13, 13, 10],
      weeklyH2H: ["L", "L", "L", "L", "L", "L", "L", "L", "L", "W", "W", "L", "W"],
      weeklyMed: ["W", "L", "L", "L", "W", "L", "L", "L", "W", "W", "W", "L", "W"],
      h2hWins: 3,
      h2hLosses: 10,
      medWins: 6,
      medLosses: 7,
      pastTitleYears: [],
      arcNote: "Started 0–9 H2H, won 3 of last 4 H2H + sits 10.2% live for Unlucky PA.",
      simOdds: {
        playoffPct: 0,
        byePct: 0,
        seedDist: [0, 0, 0, 0, 0, 0, 0, 0],
        conditional: {
          twoZero: { po: 0, bye: 0 },
          oneOne: { po: 0, bye: 0 },
          zeroTwo: { po: 0, bye: 0 },
        },
        unluckyPct: 10.2,
      },
      rootingGuide: {
        statusLabel: "Eliminated · Longshot Unlucky (10.2%)",
        headline: "Swap Dak Prescott (DAL BYE) and chase your first Weekly High ($10).",
        summary:
          "You knocked off Mike in Week 13 and are fighting to stay out of the basement while eyeing your first $10 Weekly High of 2026 (one of only three teams without one).",
        rootFor: [
          "Week 14 Weekly High ($10) vs. Thieneman Square",
        ],
        rootAgainst: [
          "Leaving a zero at QB with Dallas on bye",
        ],
        lineupAlert:
          "BYE ALERT: Dak Prescott (QB, DAL) is currently in your starting QB slot.",
      },
    },
    {
      rosterId: 12,
      seed: 11,
      teamName: "fndanks",
      ownerName: "Conner MacDonald",
      shortName: "Conner",
      handle: "fndanks",
      logoURL: "https://sleepercdn.com/avatars/7572250c2fb084c434fed0e82229e183",
      wins: 9,
      losses: 17,
      ties: 0,
      pf: 1345.06,
      pa: 1402.92,
      maxPf: 1668.08,
      faabLeft: 100,
      streak: "1L",
      weeklyScores: [
        103.52, 92.82, 114.66, 124.4, 120.56, 89.9, 126.84, 90.06, 133.66,
        78.62, 112.66, 71.96, 85.4,
      ],
      weeklyRanks: [12, 13, 13, 12, 13, 12, 12, 12, 11, 11, 11, 11, 11],
      weeklyH2H: ["L", "L", "L", "W", "L", "W", "L", "L", "W", "W", "L", "L", "W"],
      weeklyMed: ["L", "L", "L", "W", "L", "L", "W", "L", "W", "L", "W", "L", "L"],
      h2hWins: 5,
      h2hLosses: 8,
      medWins: 4,
      medLosses: 9,
      pastTitleYears: [],
      arcNote: "Spent $0 FAAB (80.6% lineup eff); knocked Aidan out of Survivor in W13.",
      simOdds: {
        playoffPct: 0,
        byePct: 0,
        seedDist: [0, 0, 0, 0, 0, 0, 0, 0],
        conditional: {
          twoZero: { po: 0, bye: 0 },
          oneOne: { po: 0, bye: 0 },
          zeroTwo: { po: 0, bye: 0 },
        },
        unluckyPct: 0,
      },
      rootingGuide: {
        statusLabel: "Eliminated · #2 Bye Kingmaker",
        headline: "Swap Brandon Aubrey (DAL BYE) — an upset over Rohan shakes up the #2 Bye.",
        summary:
          "After ending Aidan’s Survivor run in Week 13, you play spoiler again vs. #2 Ra(w) Christian Love. You still have all $100 FAAB and are hunting your first $10 Weekly High.",
        rootFor: [
          "Rhamondre Stevenson (TNF tonight) + Weekly High ($10) upset over Rohan",
        ],
        rootAgainst: [
          "Leaving a bye-week kicker in the lineup",
        ],
        lineupAlert:
          "BYE ALERT: Brandon Aubrey (K, DAL) is currently in your starting K slot.",
      },
    },
    {
      rosterId: 5,
      seed: 12,
      teamName: "Wet Rag",
      ownerName: "Trevor Meyer",
      shortName: "Trevor",
      handle: "trevmey",
      logoURL: "https://sleepercdn.com/avatars/b21de76c579d1dde5c0dd80a68a6c2b9",
      wins: 8,
      losses: 18,
      ties: 0,
      pf: 1405.14,
      pa: 1503.24,
      maxPf: 1608.44,
      faabLeft: 65,
      streak: "10L",
      weeklyScores: [
        126.92, 150.26, 130.12, 115.42, 117.5, 64.52, 92.6, 150.18, 84.52,
        102.58, 76.8, 100.34, 93.38,
      ],
      weeklyRanks: [9, 6, 4, 5, 9, 10, 10, 9, 10, 10, 10, 10, 12],
      weeklyH2H: ["L", "W", "W", "W", "L", "L", "W", "W", "L", "L", "L", "L", "L"],
      weeklyMed: ["L", "W", "W", "L", "L", "L", "L", "W", "L", "L", "L", "L", "L"],
      h2hWins: 5,
      h2hLosses: 8,
      medWins: 3,
      medLosses: 10,
      pastTitleYears: [],
      arcNote: "Sat #4 in W3 and won W8 High (150.18), then dropped 10 straight.",
      simOdds: {
        playoffPct: 0,
        byePct: 0,
        seedDist: [0, 0, 0, 0, 0, 0, 0, 0],
        conditional: {
          twoZero: { po: 0, bye: 0 },
          oneOne: { po: 0, bye: 0 },
          zeroTwo: { po: 0, bye: 0 },
        },
        unluckyPct: 0,
      },
      rootingGuide: {
        statusLabel: "Eliminated · 10-Game Skid",
        headline: "Snap the 10-game losing streak tonight in MIN @ NE vs. #4 shaanc3.",
        summary:
          "Already banked $10 from Week 8 High (150.18). With Kirk Cousins and T.J. Hockenson starting tonight on TNF, a spoiler win over Shaan ends the regular season on a high note.",
        rootFor: [
          "Kirk Cousins + T.J. Hockenson TNF fireworks tonight",
        ],
        rootAgainst: [
          "Finishing the season on a 12-game slide",
        ],
      },
    },
    {
      rosterId: 2,
      seed: 13,
      teamName: "Joonyeoup",
      ownerName: "Joon Kim",
      shortName: "Joon",
      handle: "Joonyeoup",
      logoURL: "https://sleepercdn.com/avatars/82aec8e811b839b8ec25d7b458afd57b",
      wins: 8,
      losses: 18,
      ties: 0,
      pf: 1331.22,
      pa: 1403.4,
      maxPf: 1502.74,
      faabLeft: 77,
      streak: "4L",
      weeklyScores: [
        137.6, 96.9, 130.92, 122.38, 106.76, 82.06, 88.3, 116.9, 47.54, 93.22,
        119.38, 109.26, 80.0,
      ],
      weeklyRanks: [6, 5, 2, 6, 6, 8, 11, 11, 12, 12, 12, 12, 13],
      weeklyH2H: ["W", "W", "W", "L", "W", "L", "L", "L", "L", "L", "W", "L", "L"],
      weeklyMed: ["W", "L", "W", "L", "L", "L", "L", "L", "L", "L", "W", "L", "L"],
      h2hWins: 5,
      h2hLosses: 8,
      medWins: 3,
      medLosses: 10,
      pastTitleYears: [],
      arcNote: "Reached #2 in W3 before sliding out; 3–10 vs median and chasing first $10 win.",
      simOdds: {
        playoffPct: 0,
        byePct: 0,
        seedDist: [0, 0, 0, 0, 0, 0, 0, 0],
        conditional: {
          twoZero: { po: 0, bye: 0 },
          oneOne: { po: 0, bye: 0 },
          zeroTwo: { po: 0, bye: 0 },
        },
        unluckyPct: 0,
      },
      rootingGuide: {
        statusLabel: "Eliminated · Chasing First $10 High",
        headline: "Justin Jefferson & Will Reichard open your finale tonight on TNF.",
        summary:
          "You beat Extra Chromahomes 137.60–114.26 in Week 1 and are one of three teams still seeking a $10 Weekly High.",
        rootFor: [
          "Justin Jefferson ceiling game tonight + sweeping Ashwin 2–0",
        ],
        rootAgainst: [
          "Finishing 2026 shut out of the prize ledger",
        ],
      },
    },
    {
      rosterId: 7,
      seed: 14,
      teamName: "jdewane04",
      ownerName: "Joe DeWane",
      shortName: "Joe",
      handle: "jdewane04",
      logoURL: "https://sleepercdn.com/avatars/51385ba57cd089261f6de9ce483b8716",
      wins: 4,
      losses: 22,
      ties: 0,
      pf: 1304.74,
      pa: 1499.2,
      maxPf: 1481.7,
      faabLeft: 100,
      streak: "2W",
      weeklyScores: [
        102.16, 82.32, 96.72, 123.2, 117.0, 100.32, 110.98, 80.68, 104.66, 30.1,
        97.34, 105.1, 154.16,
      ],
      weeklyRanks: [14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14],
      weeklyH2H: ["L", "L", "L", "L", "L", "L", "W", "L", "L", "L", "L", "W", "W"],
      weeklyMed: ["L", "L", "L", "L", "L", "L", "L", "L", "L", "L", "L", "L", "W"],
      h2hWins: 3,
      h2hLosses: 10,
      medWins: 1,
      medLosses: 12,
      pastTitleYears: [],
      arcNote: "All 13 weeks at #14 (30.10 low in W10) → exploded for 154.16 W13 High!",
      simOdds: {
        playoffPct: 0,
        byePct: 0,
        seedDist: [0, 0, 0, 0, 0, 0, 0, 0],
        conditional: {
          twoZero: { po: 0, bye: 0 },
          oneOne: { po: 0, bye: 0 },
          zeroTwo: { po: 0, bye: 0 },
        },
        unluckyPct: 0,
      },
      rootingGuide: {
        statusLabel: "Eliminated · Week 13 High Spoiler ($10)",
        headline: "Fresh off 154.16, play spoiler again vs. #3 Mike.",
        summary:
          "Entered Week 13 at 0–12 vs the median and immediately won the $10 Weekly High. You actually lead Mike 2–1 all-time and can wreck his #2 bye push.",
        rootFor: [
          "Hunter Henry (NE) tonight + back-to-back Weekly Highs",
        ],
        rootAgainst: [
          "Another sub-90 dud",
        ],
      },
    },
  ],
  week14Matchups: [
    {
      id: "M4",
      matchupId: 4,
      homeRosterId: 3,
      awayRosterId: 8,
      favoriteRosterId: 3,
      tag: "Game of the Week",
      stakes:
        "Winner clinches playoffs; an 0–2 Oscar loss opens the #6 door for Joey.",
      week1Score: "Ben 157.76 – Oscar 112.86",
      allTimeH2H: "Ben leads 4–1",
      tnfPlayers: ["Oscar: Minnesota Vikings DEF (MIN)"],
      byeNotes: ["Oscar benched CeeDee Lamb (WR, DAL)"],
      alertNotes: ["Ben still starting Trey McBride (TE, ARI — BYE)"],
      lineupNote: "Oscar leads league in PF (1696.94); Ben rides a 6-game streak.",
    },
    {
      id: "M6",
      matchupId: 6,
      homeRosterId: 9,
      awayRosterId: 11,
      favoriteRosterId: 9,
      tag: "Joey Must-Win",
      stakes:
        "Joey needs 2–0 (repeat Week 1 upset) + Oscar 0–2 (or +56.4 PF over 0–2 Ben).",
      week1Score: "Joey 138.70 – Zach 102.56",
      allTimeH2H: "Zach leads 4–2",
      tnfPlayers: ["Zach: Aaron Jones Sr. (MIN)"],
      byeNotes: ["No ARI/DAL byes"],
      alertNotes: [],
      lineupNote: "Joey has Mike Evans [Q], KC Concepcion [Q], Parker Washington [Q].",
    },
    {
      id: "M5",
      matchupId: 5,
      homeRosterId: 10,
      awayRosterId: 12,
      favoriteRosterId: 10,
      tag: "#2 Bye Control",
      stakes:
        "Rohan goes 2–0 to lock #2 Bye outright; 1–1 risks losing PF tiebreaks to Mike/Shaan.",
      week1Score: "Rohan 146.70 – Conner 103.52",
      allTimeH2H: "Rohan leads 6–2",
      tnfPlayers: ["Conner: Rhamondre Stevenson (NE)"],
      byeNotes: ["Rohan benched George Pickens (DAL) & Harrison Wallace III (ARI)"],
      alertNotes: ["Conner still starting Brandon Aubrey (K, DAL — BYE)"],
    },
    {
      id: "M1",
      matchupId: 1,
      homeRosterId: 14,
      awayRosterId: 7,
      favoriteRosterId: 14,
      tag: "#2 Bye Chase",
      stakes:
        "Mike goes 2–0 + Rohan <=1–1 grabs #2 Bye; Joe just dropped 154.16 in Week 13.",
      week1Score: "Mike 123.10 – Joe 102.16",
      allTimeH2H: "Joe leads 2–1",
      tnfPlayers: ["Joe: Hunter Henry (NE)"],
      byeNotes: ["No ARI/DAL byes"],
      alertNotes: [],
      lineupNote: "Mike starts Malik Nabers [Q] in Flex.",
    },
    {
      id: "M2",
      matchupId: 2,
      homeRosterId: 1,
      awayRosterId: 5,
      favoriteRosterId: 1,
      tag: "Seeding & Skid",
      stakes:
        "Shaan chases #2 Bye (2–0 + Rohan & Mike slips) vs. Trevor’s 10-game losing skid.",
      week1Score: "Shaan 139.86 – Trevor 126.92",
      allTimeH2H: "Shaan leads 2–0",
      tnfPlayers: ["Trevor: Kirk Cousins (MIN), T.J. Hockenson (MIN)"],
      byeNotes: ["No ARI/DAL byes"],
      alertNotes: [],
      lineupNote:
        "Shaan has Lamar Jackson on IR and four [Q] tags (Tuten, Watson, Bowers, Swift).",
    },
    {
      id: "M3",
      matchupId: 3,
      homeRosterId: 6,
      awayRosterId: 4,
      favoriteRosterId: 6,
      tag: "Miracle Watch",
      stakes:
        "Aidan (<0.1%) needs 2–0 + Oscar 0–2 + Joey <=1–1 + >100.54 PF swing on Oscar.",
      week1Score: "Aidan 144.74 – Charles 137.30",
      allTimeH2H: "Tied 4–4",
      tnfPlayers: [],
      byeNotes: ["Aidan benched Javonte Williams (DAL)"],
      alertNotes: ["Charles still starting Dak Prescott (QB, DAL — BYE)"],
    },
    {
      id: "M7",
      matchupId: 7,
      homeRosterId: 13,
      awayRosterId: 2,
      favoriteRosterId: 13,
      tag: "Unlucky Watch",
      stakes:
        "Extra Chromahomes (1628.82 PA) defends $10 Unlucky lead vs. Joon’s TNF stars.",
      week1Score: "Joon 137.60 – Ashwin 114.26",
      allTimeH2H: "Joon leads 2–1",
      tnfPlayers: ["Joon: Justin Jefferson (MIN), Will Reichard (MIN)"],
      byeNotes: ["No ARI/DAL byes"],
      alertNotes: [],
    },
  ],
  week13Results: [
    { teamAId: 8, scoreA: 99.84, teamBId: 9, scoreB: 99.9 },
    { teamAId: 1, scoreA: 103.96, teamBId: 7, scoreB: 154.16 },
    { teamAId: 4, scoreA: 104.62, teamBId: 14, scoreB: 97.52 },
    { teamAId: 3, scoreA: 143.38, teamBId: 5, scoreB: 93.38 },
    { teamAId: 6, scoreA: 72.82, teamBId: 12, scoreB: 85.4 },
    { teamAId: 10, scoreA: 105.36, teamBId: 13, scoreB: 89.2 },
    { teamAId: 2, scoreA: 80.0, teamBId: 11, scoreB: 111.58 },
  ],
  survivorEliminations: [
    { week: 1, rosterId: 7, teamName: "jdewane04", score: 102.16 },
    { week: 2, rosterId: 4, teamName: "yungxanh0e", score: 92.26 },
    { week: 3, rosterId: 10, teamName: "Ra(w) Christian Love", score: 89.08 },
    { week: 4, rosterId: 3, teamName: "bvelasco24", score: 103.12 },
    { week: 5, rosterId: 8, teamName: "(Josh) Block Party", score: 102.1 },
    { week: 6, rosterId: 5, teamName: "Wet Rag", score: 64.52 },
    { week: 7, rosterId: 2, teamName: "Joonyeoup", score: 88.3 },
    { week: 8, rosterId: 12, teamName: "fndanks", score: 90.06 },
    { week: 9, rosterId: 13, teamName: "Extra Chromahomes", score: 94.66 },
    { week: 10, rosterId: 1, teamName: "shaanc3", score: 98.24 },
    { week: 11, rosterId: 9, teamName: "I love Gais", score: 104.0 },
    { week: 12, rosterId: 11, teamName: "joeylovee", score: 79.82 },
    { week: 13, rosterId: 6, teamName: "Thieneman Square", score: 72.82 },
  ],
  survivorWinnerRosterId: 14,
  weeklyHighs: [
    { week: 1, rosterId: 3, teamName: "bvelasco24", score: 157.76 },
    { week: 2, rosterId: 11, teamName: "joeylovee", score: 153.48 },
    { week: 3, rosterId: 13, teamName: "Extra Chromahomes", score: 142.68 },
    { week: 4, rosterId: 8, teamName: "(Josh) Block Party", score: 172.82 },
    { week: 5, rosterId: 1, teamName: "shaanc3", score: 175.78 },
    { week: 6, rosterId: 14, teamName: "Mike", score: 142.76 },
    { week: 7, rosterId: 9, teamName: "I love Gais", score: 143.42 },
    { week: 8, rosterId: 5, teamName: "Wet Rag", score: 150.18 },
    { week: 9, rosterId: 10, teamName: "Ra(w) Christian Love", score: 154.28 },
    { week: 10, rosterId: 10, teamName: "Ra(w) Christian Love", score: 166.9 },
    { week: 11, rosterId: 8, teamName: "(Josh) Block Party", score: 145.2 },
    { week: 12, rosterId: 6, teamName: "Thieneman Square", score: 181.02 },
    { week: 13, rosterId: 7, teamName: "jdewane04", score: 154.16 },
  ],
  seasonHigh: {
    teamName: "Thieneman Square",
    ownerName: "Aidan Boyle",
    rosterId: 6,
    week: 12,
    score: 181.02,
    holdPct: 94.7,
    topPlayers: [
      { name: "Javonte Williams", position: "RB", team: "DAL", points: 33.3 },
      { name: "Jonathan Taylor", position: "FLEX", team: "IND", points: 32.9 },
      { name: "Blake Corum", position: "FLEX", team: "LAR", points: 28.5 },
      {
        name: "Washington Commanders",
        position: "DEF",
        team: "WAS",
        points: 20.0,
      },
    ],
  },
  trades: [
    {
      week: 3,
      summary:
        "Thieneman Square received Malik Nabers (WR-NYG) ↔ Mike received DJ Moore (WR-BUF)",
    },
    {
      week: 8,
      summary:
        "Ra(w) Christian Love received Christian McCaffrey (RB-SF) ↔ shaanc3 received D’Andre Swift (RB-CHI) & Trevor Lawrence (QB-JAX)",
    },
    {
      week: 8,
      summary:
        "Ra(w) Christian Love received George Pickens (WR-DAL) ↔ Thieneman Square received Emeka Egbuka (WR-TB) & Brenton Strange (TE-JAX)",
    },
  ],
  payoutSummary: {
    decidedTotal: 140,
    trackedTotal: 440,
    expectedDues: 700,
    pendingAllocation: 260,
    longestTdNote:
      "Longest TD awards ($15 × 3 = $45) stay live through Week 17; feed unconnected on live dashboard.",
    settledRows: [
      {
        rosterId: 8,
        teamName: "(Josh) Block Party",
        ownerName: "Oscar Morales",
        decidedAmount: 20,
        items: ["Wk 4 High ($10)", "Wk 11 High ($10)"],
      },
      {
        rosterId: 14,
        teamName: "Mike",
        ownerName: "Michael Solmos",
        decidedAmount: 20,
        items: ["Wk 6 High ($10)", "Survivor ($10)"],
      },
      {
        rosterId: 10,
        teamName: "Ra(w) Christian Love",
        ownerName: "Rohan Mudugere",
        decidedAmount: 20,
        items: ["Wk 9 High ($10)", "Wk 10 High ($10)"],
      },
      {
        rosterId: 3,
        teamName: "bvelasco24",
        ownerName: "Ben Velasco",
        decidedAmount: 10,
        items: ["Wk 1 High ($10)"],
      },
      {
        rosterId: 11,
        teamName: "joeylovee",
        ownerName: "Joey Love",
        decidedAmount: 10,
        items: ["Wk 2 High ($10)"],
      },
      {
        rosterId: 13,
        teamName: "Extra Chromahomes",
        ownerName: "Ashwin Thampi",
        decidedAmount: 10,
        items: ["Wk 3 High ($10)"],
      },
      {
        rosterId: 1,
        teamName: "shaanc3",
        ownerName: "Shaan Chanchani",
        decidedAmount: 10,
        items: ["Wk 5 High ($10)"],
      },
      {
        rosterId: 9,
        teamName: "I love Gais",
        ownerName: "Zach Noller",
        decidedAmount: 10,
        items: ["Wk 7 High ($10)"],
      },
      {
        rosterId: 5,
        teamName: "Wet Rag",
        ownerName: "Trevor Meyer",
        decidedAmount: 10,
        items: ["Wk 8 High ($10)"],
      },
      {
        rosterId: 6,
        teamName: "Thieneman Square",
        ownerName: "Aidan Boyle",
        decidedAmount: 10,
        items: ["Wk 12 High ($10)"],
      },
      {
        rosterId: 7,
        teamName: "jdewane04",
        ownerName: "Joe DeWane",
        decidedAmount: 10,
        items: ["Wk 13 High ($10)"],
      },
    ],
  },
  convexLagNote:
    "Production Convex last synced 2026-12-07 23:04 CST and trails live Sleeper by two 1.00-pt stat corrections (joeylovee Wk 7: 111.20 vs 110.20; Joonyeoup Wk 10: 93.22 vs 92.22, shifting Extra Chromahomes PA to 1628.82 vs 1627.82). All figures on this page reflect live Sleeper totals.",
};
