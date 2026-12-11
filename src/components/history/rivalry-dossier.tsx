"use client";

import { useMemo, useState } from "react";
import { Module } from "@/components/ui/module";
import { Tag } from "@/components/ui/tag";
import { EntryMark } from "@/components/common/entry-mark";
import type { HistoricalMatchup } from "@/types/history";
import type { AggregatedOwner } from "@/lib/owner-utils";
import { buildSeries, selectLogo } from "@/lib/history-model";
import { cn } from "@/lib/utils";

const ALL_OPPONENTS = "__all__";

/**
 * Head-to-head series lookup without nested mobile scroll traps.
 */
export function RivalryDossier({
  owners,
  matchups,
  postseasonStarts,
  logoSeason,
  className,
}: {
  owners: Map<string, AggregatedOwner>;
  matchups: HistoricalMatchup[];
  postseasonStarts: Map<number, number | null>;
  logoSeason: number | "all";
  className?: string;
}) {
  const roster = useMemo(
    () =>
      Array.from(owners.values()).sort((left, right) =>
        left.ownerName.localeCompare(right.ownerName),
      ),
    [owners],
  );

  const [primary, setPrimary] = useState<string>(
    () => roster[0]?.ownerKey ?? "",
  );
  const [opponent, setOpponent] = useState<string>(ALL_OPPONENTS);
  const [showAllMeetings, setShowAllMeetings] = useState(false);

  const series = useMemo(
    () =>
      primary
        ? buildSeries(
            owners,
            matchups,
            primary,
            opponent === ALL_OPPONENTS ? "all" : opponent,
            postseasonStarts,
          )
        : null,
    [owners, matchups, primary, opponent, postseasonStarts],
  );

  const primaryOwner = owners.get(primary);
  const opponentOwner =
    opponent === ALL_OPPONENTS ? undefined : owners.get(opponent);
  const meetings = series?.meetings ?? [];
  const visibleMeetings = showAllMeetings ? meetings : meetings.slice(0, 12);

  return (
    <Module
      title="Head to head"
      qualifier={
        series
          ? `${series.games} ${series.games === 1 ? "game" : "games"}`
          : undefined
      }
      className={className}
    >
      <div className="grid grid-cols-2 gap-2 border-b border-rule px-2.5 py-2">
        <Selector
          id="rivalry-primary"
          label="Owner"
          value={primary}
          onChange={setPrimary}
          options={roster.map((owner) => ({
            value: owner.ownerKey,
            label: owner.ownerName,
            disabled: owner.ownerKey === opponent,
          }))}
        />
        <Selector
          id="rivalry-opponent"
          label="Opponent"
          value={opponent}
          onChange={setOpponent}
          options={[
            { value: ALL_OPPONENTS, label: "All opponents" },
            ...roster.map((owner) => ({
              value: owner.ownerKey,
              label: owner.ownerName,
              disabled: owner.ownerKey === primary,
            })),
          ]}
        />
      </div>

      {series && series.games > 0 && primaryOwner ? (
        <>
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch divide-x divide-rule border-b border-rule">
            <Dossier
              owner={primaryOwner}
              logoSeason={logoSeason}
              record={`${series.wins}-${series.losses}${series.ties ? `-${series.ties}` : ""}`}
              average={series.pointsFor / series.games}
              align="left"
            />
            <span className="meta flex items-center justify-center px-2 text-[8.5px] text-ink-3">
              VS
            </span>
            {opponentOwner ? (
              <Dossier
                owner={opponentOwner}
                logoSeason={logoSeason}
                record={`${series.losses}-${series.wins}${series.ties ? `-${series.ties}` : ""}`}
                average={series.pointsAgainst / series.games}
                align="right"
              />
            ) : (
              <div className="flex flex-col justify-center px-2.5 py-2 text-right">
                <p className="text-xs font-bold text-ink">The field</p>
                <p className="num text-base font-bold leading-tight">
                  {(series.pointsAgainst / series.games).toFixed(1)}
                </p>
                <p className="meta text-[8px] text-ink-3">PA / GM</p>
              </div>
            )}
          </div>

          <table className="w-full table-fixed border-collapse text-left">
            <thead>
              <tr className="border-b border-rule">
                <th className="meta w-[58px] py-1 pl-2.5 pr-1 text-[8px] text-ink-3 sm:w-[80px]">
                  Wk
                </th>
                <th className="meta px-1.5 py-1 text-[8px] text-ink-3">Opp</th>
                <th className="meta w-[100px] px-1 py-1 text-right text-[8px] text-ink-3 sm:w-[116px]">
                  Score
                </th>
                <th className="meta w-[38px] py-1 pl-1 pr-2.5 text-right text-[8px] text-ink-3 sm:w-[52px]">
                  Res
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleMeetings.map((meeting) => (
                <tr
                  key={meeting.id}
                  className="border-b border-rule-2 last:border-b-0 hover:bg-paper-2"
                >
                  <td className="num whitespace-nowrap py-1.5 pl-2.5 pr-1 text-[10.5px] text-ink-3">
                    {String(meeting.seasonId).slice(-2)}·W{meeting.week}
                    {meeting.postseason ? (
                      <span className="block text-[8.5px] font-bold text-signal-ink sm:ml-1 sm:inline">
                        PO
                      </span>
                    ) : null}
                  </td>
                  <td className="min-w-0 [overflow-wrap:anywhere] px-1.5 py-1.5 text-[12px] font-medium">
                    {meeting.opponentName}
                  </td>
                  <td className="num whitespace-nowrap px-1 py-1.5 text-right text-[10.5px] sm:text-[11.5px]">
                    <span className="font-bold">
                      {meeting.forScore.toFixed(1)}
                    </span>
                    <span className="text-ink-3">–</span>
                    <span className="text-ink-2">
                      {meeting.againstScore.toFixed(1)}
                    </span>
                  </td>
                  <td className="whitespace-nowrap py-1.5 pl-1 pr-2.5 text-right">
                    <Tag
                      variant={
                        meeting.tied
                          ? "neutral"
                          : meeting.won
                            ? "settled"
                            : "alert"
                      }
                    >
                      {meeting.tied ? "T" : meeting.won ? "W" : "L"}
                    </Tag>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {meetings.length > 12 ? (
            <button
              type="button"
              onClick={() => setShowAllMeetings((prev) => !prev)}
              className="meta w-full cursor-pointer border-t border-rule px-3 py-2 text-center font-bold text-ink-2 hover:bg-paper-2 hover:text-ink"
            >
              {showAllMeetings
                ? "Show fewer"
                : `Show all ${meetings.length} meetings`}
            </button>
          ) : null}
        </>
      ) : (
        <p className="px-3 py-6 text-center text-xs text-ink-2">
          These two have not played inside the current filters.
        </p>
      )}
    </Module>
  );
}

function Dossier({
  owner,
  logoSeason,
  record,
  average,
  align,
}: {
  owner: AggregatedOwner;
  logoSeason: number | "all";
  record: string;
  average: number;
  align: "left" | "right";
}) {
  return (
    <div
      className={cn(
        "flex flex-col justify-center gap-1 px-2.5 py-2",
        align === "right" && "items-end text-right",
      )}
    >
      <div
        className={cn(
          "flex items-center gap-1.5",
          align === "right" && "flex-row-reverse",
        )}
      >
        <EntryMark
          logoURL={selectLogo(owner, logoSeason)}
          label={owner.ownerName}
          size="xs"
        />
        <span className="[overflow-wrap:anywhere] text-xs font-bold leading-tight">
          {owner.ownerName}
        </span>
      </div>
      <p className="num text-base font-bold leading-none">{record}</p>
      <p className="meta text-[8px] text-ink-3">{average.toFixed(1)} PPG</p>
    </div>
  );
}

function Selector({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string; disabled?: boolean }>;
}) {
  return (
    <div>
      <label htmlFor={id} className="meta block text-[8px] text-ink-3">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-0.5 h-8 w-full border border-ink bg-paper px-2 text-xs font-medium text-ink"
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
