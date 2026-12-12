"use client";

import { useState } from "react";
import { ownerSeasons, type WeeklyComparison } from "@/lib/season-history";
import { SeasonPlayers } from "./lineups";
import type { HistoricalMatchup, SeasonDescriptor } from "@/types/history";
import { ReceiptDrawer } from "@/components/common/receipt-drawer";
import { getLoreForTeam } from "@/data/league-lore";

export function OwnerSeasons({
  owner,
  name,
  games,
  seasons,
  starts,
  rings,
}: {
  owner: string;
  name: string;
  games: HistoricalMatchup[];
  seasons: SeasonDescriptor[];
  starts: Map<number, number | null>;
  rings: number[];
}) {
  const rows = ownerSeasons(games, owner, seasons, starts);
  const [active, select] = useState<number | null>(null);
  const hasBaseline = rows.some((r) => r.compared);
  const hasLore = !!getLoreForTeam(name)?.receipts.length;
  const best = Math.max(
    1,
    ...rows.map((r) => r.points / (r.wins + r.ties + r.losses)),
  );
  return (
    <div className="border-y border-ink bg-obsidian text-paper">
      <div className="flex min-h-9 items-center justify-between bg-iris px-2 text-xs font-bold text-ink">
        <span>{name}</span>
        {rings.length > 0 && (
          <span className="num">
            {rings.length} {rings.length === 1 ? "ring" : "rings"} ·{" "}
            {rings.join(", ")}
          </span>
        )}
      </div>
      {rows.map((r) => {
        const open = active === r.season;
        const ppg = r.points / (r.wins + r.ties + r.losses);
        const delta = r.actual - r.expected;
        return (
          <div key={r.season} className="border-b border-white/20">
            <button
              type="button"
              aria-expanded={open}
              aria-label={`${r.season} starters for ${r.team}`}
              onClick={() => select(open ? null : r.season)}
              className="grid w-full grid-cols-[1fr_auto] gap-x-2 gap-y-1 px-2 py-2 text-left text-xs hover:bg-white/10"
            >
              <span className="min-w-0 font-semibold [overflow-wrap:anywhere]">
                <span className="num mr-2 text-butter">{r.season}</span>
                {r.team}
              </span>
              <span className="num">
                {r.wins}–{r.losses}
                {r.ties ? `–${r.ties}` : ""}
              </span>
              <span className="flex items-center gap-2">
                <span className="num text-[11px]">{ppg.toFixed(1)} PF/G</span>
                <span aria-hidden className="h-1 flex-1 bg-white/15">
                  <span
                    className="block h-full bg-iris"
                    style={{ width: (ppg / best) * 100 + "%" }}
                  />
                </span>
              </span>
              <span className="font-semibold text-butter">
                Starters {open ? "−" : "+"}
              </span>
              {r.compared > 0 && (
                <span className="num col-span-2 text-[10px] text-paper/85">
                  Regular · {r.actual} W vs {r.expected.toFixed(1)} expected (
                  {signed(delta)})
                </span>
              )}
            </button>
            {open && (
              <SeasonPlayers games={games} owner={owner} season={r.season} />
            )}
          </div>
        );
      })}
      <div className="flex flex-wrap items-start justify-between gap-1 px-2">
        {hasBaseline && (
          <details className="min-w-0 grow basis-36 open:basis-full">
            <summary className="flex min-h-11 items-center gap-2 text-xs">
              Schedule luck
            </summary>
            <LuckWindow
              weeks={rows
                .flatMap((r) => r.weeks)
                .sort((a, b) => a.season - b.season || a.week - b.week)}
            />
            <p className="pb-3 text-xs leading-relaxed">
              Expected wins use every possible opponent in each complete
              regular-season week. Ties count half. Median wins are excluded.
            </p>
          </details>
        )}
        {hasLore && (
          <details className="min-w-0 open:basis-full">
            <summary className="flex min-h-10 items-center gap-2 text-[11px]">
              Receipts
            </summary>
            <ReceiptDrawer teamOrOwner={name} />
          </details>
        )}
      </div>
    </div>
  );
}

function signed(value: number) {
  const rounded = Math.round(value * 10) / 10;
  return (rounded > 0 ? "+" : "") + rounded.toFixed(1);
}

function LuckWindow({ weeks }: { weeks: WeeklyComparison[] }) {
  const [span, setSpan] = useState(Math.min(13, weeks.length));
  const count = Math.min(weeks.length, span);
  const sample = weeks.slice(-count);
  const actual = sample.reduce((sum, x) => sum + x.actual, 0);
  const expected = sample.reduce((sum, x) => sum + x.expected, 0);
  const label = (w: WeeklyComparison) => `${w.season} W${w.week}`;
  return (
    <div className="mb-2 border border-white/20 p-2">
      <div className="flex flex-wrap justify-between gap-1 text-xs">
        <span>
          {label(sample[0])} – {label(sample[sample.length - 1])}
        </span>
        <strong className="num text-butter">
          {signed(actual - expected)} W
        </strong>
      </div>
      <div className="relative mt-2 flex h-14 gap-px" aria-hidden>
        <div className="absolute inset-x-0 top-1/2 border-t border-paper/40" />
        {weeks.map((w, i) => (
          <span
            key={w.season + "-" + w.week}
            className={`relative flex-1 ${i < weeks.length - count ? "opacity-25" : ""}`}
          >
            <span
              className={`absolute inset-x-0 ${w.actual >= w.expected ? "bottom-1/2 bg-butter" : "top-1/2 bg-iris"}`}
              style={{ height: Math.abs(w.actual - w.expected) * 50 + "%" }}
            />
          </span>
        ))}
      </div>
      <div className="num mt-1 flex flex-wrap justify-between gap-1 text-[11px]">
        <span>
          {actual} W vs {expected.toFixed(1)} expected
        </span>
        <span>
          {(sample.reduce((sum, w) => sum + w.points, 0) / count).toFixed(1)}{" "}
          PF/G
        </span>
      </div>
      {weeks.length > 1 && (
        <label className="mt-1 flex min-h-11 items-center gap-3 text-xs">
          <span className="num w-20 shrink-0">
            Last {count} {count === 1 ? "game" : "games"}
          </span>
          <input
            aria-label="Recent regular-season games"
            className="h-10 min-w-0 flex-1 accent-butter"
            type="range"
            min={1}
            max={weeks.length}
            value={count}
            onChange={(e) => setSpan(Number(e.target.value))}
          />
        </label>
      )}
    </div>
  );
}
