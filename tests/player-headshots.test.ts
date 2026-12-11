import assert from "node:assert/strict";
import test from "node:test";
import {
  playerMonogram,
  resolvePlayerHeadshot,
} from "../src/lib/player-headshots.ts";

test("resolvePlayerHeadshot resolves known 2026 starters, rookies, D/ST, and fallbacks", () => {
  assert.equal(
    resolvePlayerHeadshot({ name: "Ollie Gordon II" }),
    "https://a.espncdn.com/i/headshots/nfl/players/full/4711533.png",
  );
  assert.equal(
    resolvePlayerHeadshot({ name: "Fernando Mendoza" }),
    "https://a.espncdn.com/i/headshots/nfl/players/full/4837248.png",
  );
  assert.equal(
    resolvePlayerHeadshot({ name: "Javonte Williams" }),
    "https://a.espncdn.com/i/headshots/nfl/players/full/4361579.png",
  );
  assert.equal(
    resolvePlayerHeadshot({ name: "Jonathan Taylor" }),
    "https://a.espncdn.com/i/headshots/nfl/players/full/4242335.png",
  );
  assert.equal(
    resolvePlayerHeadshot({ name: "Blake Corum" }),
    "https://a.espncdn.com/i/headshots/nfl/players/full/4429096.png",
  );
  assert.equal(
    resolvePlayerHeadshot({
      name: "Commanders D/ST",
      position: "DEF",
      team: "WAS",
    }),
    "https://a.espncdn.com/i/teamlogos/nfl/500/wsh.png",
  );
  assert.equal(
    resolvePlayerHeadshot({
      name: "Explicit URL",
      headshot: "https://example.com/custom.png",
    }),
    "https://example.com/custom.png",
  );
  assert.equal(
    resolvePlayerHeadshot({ playerId: 123456 }),
    "https://a.espncdn.com/i/headshots/nfl/players/full/123456.png",
  );
  assert.equal(
    resolvePlayerHeadshot({ playerId: "9988" }),
    "https://sleepercdn.com/content/nfl/players/thumb/9988.jpg",
  );
  assert.equal(resolvePlayerHeadshot({ name: "Unknown Player" }), undefined);
});

test("playerMonogram ignores trailing generational suffixes", () => {
  assert.equal(playerMonogram("Ollie Gordon II"), "OG");
  assert.equal(playerMonogram("Tyrone Tracy Jr."), "TT");
  assert.equal(playerMonogram("Marvin Harrison III"), "MH");
  assert.equal(playerMonogram("Commanders"), "COM");
  assert.equal(playerMonogram("II"), "II");
  assert.equal(playerMonogram(undefined), "NFL");
  assert.equal(playerMonogram(""), "NFL");
});
