export interface LoreReceipt {
  ts: string;
  quote: string;
}

export interface ManagerLore {
  key: string;
  ownerName: string;
  shortName: string;
  rosterId: number;
  teamNames: string[];
  ownerAliases: string[];
  streakLabel?: string;
  draftNote?: string;
  fractureBadge?: string;
  redactedTrail?: boolean;
  bearsChip?: boolean;
  millerSpot?: "matchup" | "playoff";
  checkerboardVoid?: boolean;
  pcbObsidian?: boolean;
  receipts: LoreReceipt[];
}

export const DEVONTA_POOL = [
  "DeVonta",
  "Davonte",
  "Devonte",
  "Davanta",
  "Davante",
  "DeVante",
] as const;

export const SGP_VOID_STUB = {
  id: "STUB #0209",
  status: "VOID",
  wager: "$20.00",
  payout: "$654.21 (+3171)",
  crossedLeg: "HUNTER HENRY ANYTIME TD",
  marginNote: "AJ BARNER",
  receipts: [
    { ts: "2026-02-08 17:16 · Trevor", quote: "20$" },
    { ts: "2026-02-08 17:29 · Trevor", quote: "Here it is / Love it or hate it" },
    {
      ts: "2026-12-07 19:51 · Rohan",
      quote: "Aj barner gotta be least ethical fantasy player oat",
    },
  ],
} as const;

export const CHAMPION_LORE = [
  {
    year: 2025,
    ownerName: "Ben Velasco",
    teamName: "bvelasco24",
    mode: "PCB FOIL",
    tier: "pcb" as const,
    note: "Defending Champ · #5 seed (6W)",
  },
  {
    year: 2024,
    ownerName: "Oscar Morales",
    teamName: "(Josh) Block Party",
    mode: "HALFTONE",
    tier: "halftone" as const,
    note: "#6 seed · 99.84 cliff",
  },
  {
    year: 2023,
    ownerName: "Shaan Chanchani",
    teamName: "shaanc3",
    mode: "SCANLINE",
    tier: "scanline" as const,
    note: "#4 seed · 10–3 vs median",
  },
  {
    year: 2022,
    ownerName: "Rohan Mudugere",
    teamName: "Ra(w) Christian Love",
    mode: "RAW HTML",
    tier: "raw" as const,
    note: "#2 seed · CMC + Pickens",
  },
] as const;

export const MANAGER_LORE: ManagerLore[] = [
  {
    key: "zach",
    ownerName: "Zach Noller",
    shortName: "Zach",
    rosterId: 9,
    teamNames: ["I love Gais"],
    ownerAliases: ["zach", "zach noller", "znoller", "i love gais"],
    pcbObsidian: true,
    receipts: [
      { ts: "2026-08-10 13:28 · Aidan", quote: "Mr. noller getting love on the big screen‼️‼️" },
      { ts: "2026-08-10 13:29 · Joey", quote: "Mf got building the American dream background too" },
      {
        ts: "2026-11-24 10:58 · Zach → Aidan",
        quote: "“yeah it’s harder than you think it is” → “Shut up median merchant”",
      },
    ],
  },
  {
    key: "rohan",
    ownerName: "Rohan Mudugere",
    shortName: "Rohan",
    rosterId: 10,
    teamNames: ["Ra(w) Christian Love", "27th Massage"],
    ownerAliases: ["rohan", "rohan mudugere", "raw christian love", "ra(w) christian love", "27th massage"],
    receipts: [
      { ts: "2025-11-20 18:17 · Rohan", quote: "It’s cuz n < 30" },
      {
        ts: "2026-12-07 19:51 · Rohan",
        quote: "Aj barner gotta be least ethical fantasy player oat",
      },
    ],
  },
  {
    key: "mike",
    ownerName: "Michael Solmos",
    shortName: "Mike",
    rosterId: 14,
    teamNames: ["Mike"],
    ownerAliases: ["mike", "michael solmos", "msolmos"],
    bearsChip: true,
    receipts: [
      {
        ts: "2026-09-07 15:52 · Mike",
        quote:
          "Does sleeper have the little miller lite animation saying good luck next time when I lose though?",
      },
      { ts: "2025-09-01 12:28 · Mike", quote: "Got my scouting report here" },
    ],
  },
  {
    key: "shaan",
    ownerName: "Shaan Chanchani",
    shortName: "Shaan",
    rosterId: 1,
    teamNames: ["shaanc3"],
    ownerAliases: ["shaan", "shaan chanchani", "shaanc3"],
    receipts: [
      { ts: "2025-11-20 17:36 · Oscar", quote: "n is not larger than 30 shaan" },
      {
        ts: "2025-09-16 19:15 · Shaan",
        quote:
          "He has an internal pool of like 6 possible spellings and randomly samples the same pool",
      },
    ],
  },
  {
    key: "ben",
    ownerName: "Ben Velasco",
    shortName: "Ben",
    rosterId: 3,
    teamNames: ["bvelasco24"],
    ownerAliases: ["ben", "ben velasco", "bvelasco24"],
    receipts: [
      { ts: "2026-01-03 12:59 · Shaan", quote: "no way this mf won with 93" },
      { ts: "2026-01-12 14:25 · Ben", quote: "The champ should see all the spoils of war" },
    ],
  },
  {
    key: "oscar",
    ownerName: "Oscar Morales",
    shortName: "Oscar",
    rosterId: 8,
    teamNames: ["(Josh) Block Party", "Block Party"],
    ownerAliases: ["oscar", "oscar morales", "(josh) block party", "block party"],
    fractureBadge: "99.84/99.90 (−0.06)",
    millerSpot: "playoff",
    receipts: [
      { ts: "2026-12-07 22:06 · Rohan", quote: "Damn that made you miss the median too 💀💀" },
      {
        ts: "2026-12-01 10:25 · Oscar",
        quote: "3rd seed and I very well could be bounced into the toilet bowl",
      },
    ],
  },
  {
    key: "joey",
    ownerName: "Joey Love",
    shortName: "Joey",
    rosterId: 11,
    teamNames: ["joeylovee", "Team Jettas"],
    ownerAliases: ["joey", "joey love", "joeylovee", "team jettas"],
    receipts: [
      { ts: "2025-09-16 19:16 · Joey", quote: "Yea I used to google it but you get the vibe" },
      {
        ts: "2026-12-01 11:25 · Joey",
        quote: "I will not feel bad to the person who’s stolen my k9 production the past 5 weeks",
      },
    ],
  },
  {
    key: "aidan",
    ownerName: "Aidan Boyle",
    shortName: "Aidan",
    rosterId: 6,
    teamNames: ["Thieneman Square"],
    ownerAliases: ["aidan", "aidan boyle", "thieneman square"],
    receipts: [
      {
        ts: "2026-12-01 09:44 · Aidan",
        quote: "So fucked up the year i get more than 4 wins everyone else good",
      },
      { ts: "2026-11-24 10:36 · Aidan", quote: "Losing league median by .3 points fuck my life" },
    ],
  },
  {
    key: "ashwin",
    ownerName: "Ashwin Thampi",
    shortName: "Ashwin",
    rosterId: 13,
    teamNames: ["Extra Chromahomes", "NLE Chompa"],
    ownerAliases: ["ashwin", "ashwin thampi", "extra chromahomes", "nle chompa"],
    receipts: [
      { ts: "2026-09-20 16:57 · Ashwin", quote: "My season’s over ggs" },
      { ts: "2026-12-06 12:36 · Ashwin", quote: "Are we deadass" },
    ],
  },
  {
    key: "charles",
    ownerName: "Charles McCann",
    shortName: "Charles",
    rosterId: 4,
    teamNames: ["yungxanh0e", "despair (sad)", "Tamura Tagovailoa"],
    ownerAliases: ["charles", "charles mccann", "yungxanh0e", "despair (sad)", "tamura tagovailoa"],
    redactedTrail: true,
    receipts: [
      { ts: "2026-11-01 16:54 · Charles", quote: "My team is so sorry" },
      {
        ts: "2025-10-01 14:35 · Charles",
        quote: "This FAAB budget shit is hilarious I got 2 beans left😭",
      },
    ],
  },
  {
    key: "conner",
    ownerName: "Conner MacDonald",
    shortName: "Conner",
    rosterId: 12,
    teamNames: ["fndanks"],
    ownerAliases: ["conner", "conner macdonald", "fndanks"],
    draftNote: "drafted_by: eli · $100",
    receipts: [
      {
        ts: "2026-08-20 08:34 · Conner → Joey",
        quote: "“I need to see when my drafter is available” → “Ballknowledge $20/mo”",
      },
      { ts: "2026-09-07 18:02 · Conner", quote: "PLANE WIFI WORKED!!" },
    ],
  },
  {
    key: "trevor",
    ownerName: "Trevor Meyer",
    shortName: "Trevor",
    rosterId: 5,
    teamNames: ["Wet Rag"],
    ownerAliases: ["trevor", "trevor meyer", "wet rag"],
    millerSpot: "matchup",
    receipts: [
      { ts: "2026-02-08 17:16 · Trevor", quote: "20$" },
      { ts: "2026-02-08 17:29 · Trevor", quote: "Here it is / Love it or hate it" },
    ],
  },
  {
    key: "joon",
    ownerName: "Joon Kim",
    shortName: "Joon",
    rosterId: 2,
    teamNames: ["Joonyeoup"],
    ownerAliases: ["joon", "joon kim", "joonyeoup"],
    receipts: [
      { ts: "2024-12-31 09:15 · Joon", quote: "Thank you auto draft 🙏" },
      { ts: "2026-09-24 20:16 · Joon", quote: "Can I bet against myself" },
    ],
  },
  {
    key: "joe",
    ownerName: "Joe DeWane",
    shortName: "Joe",
    rosterId: 7,
    teamNames: ["jdewane04"],
    ownerAliases: ["joe", "joe dewane", "jdewane04"],
    checkerboardVoid: true,
    receipts: [
      {
        ts: "2026-09-07 18:33 · Joe",
        quote: "Trust bro / I wiped last year / Had to reach a lik / Lil",
      },
      {
        ts: "2026-10-22 08:55 · Mike",
        quote: "If Joe finishes winless he’s gotta legally change his name to owen",
      },
    ],
  },
];

const normalize = (value: string) => value.trim().toLowerCase();

const LORE_INDEX = new Map<string, ManagerLore>();
for (const entry of MANAGER_LORE) {
  LORE_INDEX.set(normalize(entry.ownerName), entry);
  LORE_INDEX.set(normalize(entry.shortName), entry);
  entry.teamNames.forEach((name) => LORE_INDEX.set(normalize(name), entry));
  entry.ownerAliases.forEach((alias) => LORE_INDEX.set(normalize(alias), entry));
}

export const getLoreForTeam = (nameOrOwner?: string | null): ManagerLore | null => {
  if (!nameOrOwner) return null;
  const norm = normalize(nameOrOwner);
  const direct = LORE_INDEX.get(norm);
  if (direct) return direct;
  for (const entry of MANAGER_LORE) {
    if (
      norm.includes(normalize(entry.shortName)) &&
      entry.shortName.length >= 3
    ) {
      return entry;
    }
  }
  return null;
};
