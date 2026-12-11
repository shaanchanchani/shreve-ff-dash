const KNOWN_PLAYER_ESPN_IDS: Record<string, string> = {
  "javonte williams": "4361579",
  "jonathan taylor": "4242335",
  "blake corum": "4429096",
  "ollie gordon ii": "4711533",
  "ollie gordon": "4711533",
  "fernando mendoza": "4837248",
};

const ESPN_TEAM_CODES: Record<string, string> = {
  WAS: "wsh",
  LAR: "lar",
  JAC: "jax",
};

const normalizeName = (value: string) =>
  value.trim().toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ");

/**
 * Resolves a real NFL player headshot or D/ST logo URL even when Convex stored a
 * Sleeper-only player without an ESPN ID match.
 */
export const resolvePlayerHeadshot = (player: {
  name?: string;
  position?: string;
  team?: string;
  headshot?: string;
  playerId?: string | number;
}): string | undefined => {
  if (player.headshot) return player.headshot;

  const pos = (player.position ?? "").toUpperCase();
  if (pos === "DEF" || pos === "D/ST" || pos === "DST") {
    const teamRaw = (player.team ?? "").trim().toUpperCase();
    if (teamRaw) {
      const code = (ESPN_TEAM_CODES[teamRaw] ?? teamRaw).toLowerCase();
      return `https://a.espncdn.com/i/teamlogos/nfl/500/${code}.png`;
    }
  }

  if (player.name) {
    const espnId = KNOWN_PLAYER_ESPN_IDS[normalizeName(player.name)];
    if (espnId) {
      return `https://a.espncdn.com/i/headshots/nfl/players/full/${espnId}.png`;
    }
  }

  if (typeof player.playerId === "number") {
    return `https://a.espncdn.com/i/headshots/nfl/players/full/${player.playerId}.png`;
  }

  if (typeof player.playerId === "string" && /^\d{4,7}$/.test(player.playerId)) {
    return `https://sleepercdn.com/content/nfl/players/thumb/${player.playerId}.jpg`;
  }

  return undefined;
};

const SUFFIX_RE = /^(jr|sr|ii|iii|iv|v)$/i;

/**
 * Computes a concise fallback monogram without grabbing generational suffixes
 * like "II" or "Jr." as the player identifier.
 */
export const playerMonogram = (name?: string): string => {
  if (!name) return "NFL";
  const tokens = name
    .trim()
    .split(/\s+/)
    .map((part) => part.replace(/[^A-Za-z0-9]/g, ""))
    .filter(Boolean);
  if (tokens.length === 0) return "NFL";
  while (tokens.length > 1 && SUFFIX_RE.test(tokens[tokens.length - 1])) {
    tokens.pop();
  }
  if (tokens.length >= 2) {
    return `${tokens[0][0]}${tokens[tokens.length - 1][0]}`.toUpperCase();
  }
  return tokens[0].slice(0, 3).toUpperCase();
};
