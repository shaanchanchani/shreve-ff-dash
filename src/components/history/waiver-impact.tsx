"use client";

import { useMemo, useState } from "react";
import { Module } from "@/components/ui/module";
import { EntryMark, PlayerMark } from "@/components/common/entry-mark";
import { selectLogo } from "@/lib/history-model";
import {
  buildWaiverImpact,
  type ImpactPositionFilter,
  type PickupImpact,
} from "@/lib/waiver-impact-model";
import type { AggregatedOwner } from "@/lib/owner-utils";
import type { HistoricalMatchup } from "@/types/history";
import { cn } from "@/lib/utils";
import { WaiverBenchValue } from "@/components/history/waiver-bench-value";

const signed = (value: number) =>
  `${value >= 0 ? "+" : "−"}${Math.abs(value).toFixed(1)}`;
const impactTone = (value: number) =>
  value < -0.05 ? "text-danger-ink" : "text-ink";

function PickupDetail({ pickup }: { pickup: PickupImpact }) {
  return (
    <div className="space-y-2 border-t border-rule-2 bg-paper-2/60 px-2.5 py-2 text-xs text-ink-2">
      <dl className="grid grid-cols-3 gap-2">
        <div>
          <dt className="meta text-[8px]">Scored</dt>
          <dd className="num text-sm font-bold text-ink">
            {pickup.points.toFixed(1)}
          </dd>
        </div>
        <div>
          <dt className="meta text-[8px]">Bench alt</dt>
          <dd className="num text-sm font-bold text-ink">
            {(pickup.points - pickup.impact).toFixed(1)}
          </dd>
        </div>
        <div>
          <dt className="meta text-[8px]">Per start</dt>
          <dd
            className={cn("num text-sm font-bold", impactTone(pickup.impact))}
          >
            {signed(pickup.impact / pickup.starts)}
          </dd>
        </div>
      </dl>
      <p className="leading-snug">
        Best W{pickup.bestStart.week}: {pickup.bestStart.score.toFixed(1)} −{" "}
        {pickup.bestStart.benchmark.toFixed(1)} (
        {pickup.bestStart.replacementName}) ={" "}
        <strong className="font-semibold text-ink">
          {signed(pickup.bestStart.impact)}
        </strong>
      </p>
    </div>
  );
}

type WaiverImpactProps = {
  matchups: HistoricalMatchup[];
  owners: Map<string, AggregatedOwner>;
  season: number | "all";
  className?: string;
};

export function WaiverImpact({ className, ...props }: WaiverImpactProps) {
  const [metric, setMetric] = useState<"started" | "bench">("started");
  return (
    <div className={cn("min-w-0 space-y-2.5", className)}>
      <div
        className="flex border border-ink bg-paper-0"
        role="group"
        aria-label="Waiver value measure"
      >
        {(["started", "bench"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={metric === option}
            onClick={() => setMetric(option)}
            className={cn(
              "num h-9 flex-1 cursor-pointer border-l border-ink px-3 text-[10px] font-bold uppercase first:border-l-0",
              metric === option
                ? "bg-obsidian text-paper"
                : "text-ink-2 hover:bg-paper-2",
            )}
          >
            {option === "started" ? "Started impact" : "Bench value"}
          </button>
        ))}
      </div>
      {metric === "started" ? (
        <StartedWaiverImpact {...props} />
      ) : (
        <WaiverBenchValue matchups={props.matchups} owners={props.owners} />
      )}
    </div>
  );
}

function StartedWaiverImpact({
  matchups,
  owners,
  season,
  className,
}: WaiverImpactProps) {
  const [view, setView] = useState<"pickups" | "managers">("pickups");
  const [position, setPosition] = useState<ImpactPositionFilter>("offense");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showMethod, setShowMethod] = useState(false);
  const [limit, setLimit] = useState(10);
  const result = useMemo(
    () => buildWaiverImpact(matchups, position),
    [matchups, position],
  );
  const rows = view === "pickups" ? result.pickups : result.managers;
  const ownerName = (key: string, fallback: string) =>
    owners.get(key)?.ownerName ?? fallback;

  return (
    <Module
      title="Waiver impact"
      qualifier="Points over eligible bench"
      className={className}
      status={
        <button
          type="button"
          onClick={() => setShowMethod((prev) => !prev)}
          aria-expanded={showMethod}
          className="num cursor-pointer border border-rule px-1.5 py-0.5 text-[9px] font-bold text-ink-2 hover:border-ink hover:text-ink"
        >
          ?
        </button>
      }
    >
      <div className="grid grid-cols-2 gap-2 border-b border-rule-2 px-2.5 py-2">
        <div
          className="flex border border-ink bg-paper"
          role="group"
          aria-label="Waiver ranking view"
        >
          {(["pickups", "managers"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              onClick={() => {
                setView(option);
                setExpanded(null);
                setLimit(10);
              }}
              className={cn(
                "num h-8 flex-1 cursor-pointer border-l border-ink px-2 text-[9.5px] font-bold uppercase first:border-l-0",
                view === option
                  ? "bg-obsidian text-paper"
                  : "text-ink-2 hover:bg-paper-2",
              )}
            >
              {option}
            </button>
          ))}
        </div>

        <label className="sr-only" htmlFor="waiver-pos-select">
          Positions
        </label>
        <select
          id="waiver-pos-select"
          value={position}
          onChange={(event) => {
            setPosition(event.target.value as ImpactPositionFilter);
            setExpanded(null);
            setLimit(10);
          }}
          className="h-8 w-full border border-ink bg-paper px-2 text-xs font-medium text-ink"
        >
          <option value="offense">Offense</option>
          <option value="QB">QB</option>
          <option value="RB">RB</option>
          <option value="WR">WR</option>
          <option value="TE">TE</option>
          <option value="D/ST">D/ST</option>
        </select>
      </div>

      {showMethod ? (
        <div className="border-b border-rule-2 bg-paper px-2.5 py-2 text-[11px] leading-relaxed text-ink-2">
          Impact = pickup points minus eligible bench alternative that week
          (including FLEX). Only undrafted pickups count; ESPN seasons
          (2022–2025) infer pickups from roster history.
          {result.skippedStarts > 0
            ? ` ${result.skippedStarts} starts without eligible bench alternatives excluded.`
            : ""}
        </div>
      ) : null}

      {rows.length === 0 ? (
        <p className="px-3 py-6 text-center text-xs text-ink-2">
          No comparable pickup starts for these filters.
        </p>
      ) : (
        <>
          <ol className="divide-y divide-rule-2">
            {view === "pickups"
              ? result.pickups.slice(0, limit).map((pickup, index) => {
                  const open = expanded === pickup.key;
                  return (
                    <li key={pickup.key}>
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-controls={`pickup-${pickup.key}`}
                        onClick={() => setExpanded(open ? null : pickup.key)}
                        className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-2 text-left hover:bg-paper-2"
                      >
                        <span className="num w-5 shrink-0 text-[10.5px] text-ink-3">
                          {index + 1}
                        </span>
                        <PlayerMark
                          name={pickup.playerName}
                          headshotURL={pickup.headshotURL}
                          size={26}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block [overflow-wrap:anywhere] text-xs font-bold leading-tight">
                            {pickup.playerName}
                          </span>
                          <span className="num block [overflow-wrap:anywhere] text-[10px] text-ink-2">
                            {ownerName(pickup.ownerKey, pickup.ownerName)} ·{" "}
                            {season === "all" && <>{pickup.season} · </>}
                            <span className="whitespace-nowrap">
                              {pickup.starts}{" "}
                              {pickup.starts === 1 ? "start" : "starts"}
                            </span>
                          </span>
                        </span>
                        <span
                          className={cn(
                            "num shrink-0 text-xs font-bold",
                            impactTone(pickup.impact),
                          )}
                        >
                          {signed(pickup.impact)}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-[10px] text-ink-3"
                        >
                          {open ? "▾" : "▸"}
                        </span>
                      </button>
                      {open ? (
                        <div id={`pickup-${pickup.key}`}>
                          <PickupDetail pickup={pickup} />
                        </div>
                      ) : null}
                    </li>
                  );
                })
              : result.managers.slice(0, limit).map((manager, index) => {
                  const open = expanded === manager.ownerKey;
                  return (
                    <li key={manager.ownerKey}>
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-controls={`manager-impact-${manager.ownerKey}`}
                        onClick={() =>
                          setExpanded(open ? null : manager.ownerKey)
                        }
                        className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-2 text-left hover:bg-paper-2"
                      >
                        <span className="num w-5 shrink-0 text-[10.5px] text-ink-3">
                          {index + 1}
                        </span>
                        <EntryMark
                          logoURL={selectLogo(
                            owners.get(manager.ownerKey),
                            season,
                          )}
                          label={manager.ownerName}
                          size="xs"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block [overflow-wrap:anywhere] text-xs font-bold">
                            {ownerName(manager.ownerKey, manager.ownerName)}
                          </span>
                          <span className="num block text-[10px] text-ink-2">
                            {manager.starts} starts · {manager.bigStarts} big
                          </span>
                        </span>
                        <span
                          className={cn(
                            "num shrink-0 text-xs font-bold",
                            impactTone(manager.impact),
                          )}
                        >
                          {signed(manager.impact)}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-[10px] text-ink-3"
                        >
                          {open ? "▾" : "▸"}
                        </span>
                      </button>
                      {open ? (
                        <div
                          id={`manager-impact-${manager.ownerKey}`}
                          className="border-t border-rule-2 bg-paper-2/60 px-2.5 py-2"
                        >
                          <p className="mb-1.5 text-[11px] text-ink-2">
                            {signed(manager.impact / manager.starts)} per start
                            · {manager.swingWins} win swings
                          </p>
                          <ul className="divide-y divide-rule-2">
                            {manager.pickups.map((pickup) => (
                              <li
                                key={pickup.key}
                                className="flex items-center justify-between gap-2 py-1 text-[11px]"
                              >
                                <span className="min-w-0 [overflow-wrap:anywhere]">
                                  {pickup.playerName} ({pickup.season})
                                </span>
                                <span
                                  className={cn(
                                    "num shrink-0",
                                    impactTone(pickup.impact),
                                  )}
                                >
                                  {signed(pickup.impact)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
          </ol>
          {rows.length > limit ? (
            <button
              type="button"
              onClick={() => setLimit(limit + 10)}
              className="meta w-full cursor-pointer border-t border-rule-2 px-3 py-2 text-center font-bold text-ink-2 hover:bg-paper-2"
            >
              Show {Math.min(10, rows.length - limit)} more
            </button>
          ) : null}
        </>
      )}
    </Module>
  );
}
