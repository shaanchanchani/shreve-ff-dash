/* eslint-disable @next/next/no-img-element */
"use client";

import { Fragment, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useLeagueHistorySummary } from "@/hooks/use-league-history";
import { Module } from "@/components/ui/module";
import { Notice } from "@/components/ui/notice";
import { EntryMark } from "@/components/common/entry-mark";
import { ReceiptDrawer } from "@/components/common/receipt-drawer";
import { ModuleSkeleton } from "@/components/dashboard/skeletons";
import { CHAMPION_LORE } from "@/data/league-lore";
import { OwnerSeasons } from "./owner-seasons";
import { aggregateOwners, canonicalOwnerKey } from "@/lib/owner-utils";
import {
  buildLedger,
  buildRecordBook,
  buildVolumes,
  derivePostseasonStart,
  filterByScope,
  type Scope,
} from "@/lib/history-model";
import { cn } from "@/lib/utils";

const RivalryDossier = dynamic(
  () =>
    import("@/components/history/rivalry-dossier").then(
      (module) => module.RivalryDossier,
    ),
  {
    loading: () => <ModuleSkeleton title="Head to head" rows={5} />,
  },
);

const WaiverSection = dynamic(
  () =>
    import("@/components/history/waiver-section").then(
      (module) => module.WaiverSection,
    ),
  {
    loading: () => <ModuleSkeleton title="Waiver impact" rows={6} />,
  },
);

type SeasonFilter = "all" | number;
type HistorySubView = "archive" | "h2h" | "waivers";

export function Archive() {
  const { data, error, isLoading } = useLeagueHistorySummary();
  const [season, setSeason] = useState<SeasonFilter>("all");
  const [scope, setScope] = useState<Scope>("all");
  const [subView, setSubView] = useState<HistorySubView>("archive");
  const [inspectedOwner, setInspectedOwner] = useState<string | null>(null);
  const [recordsOpen, setRecordsOpen] = useState(false);

  const postseasonStarts = useMemo(
    () => derivePostseasonStart(data?.matchups ?? []),
    [data?.matchups],
  );

  const owners = useMemo(
    () => aggregateOwners(data?.owners ?? []),
    [data?.owners],
  );

  const scopedMatchups = useMemo(() => {
    const base = data?.matchups ?? [];
    const bySeason =
      season === "all"
        ? base
        : base.filter((matchup) => matchup.seasonId === season);
    return filterByScope(bySeason, scope, postseasonStarts);
  }, [data?.matchups, season, scope, postseasonStarts]);

  const volumes = useMemo(
    () =>
      buildVolumes(data?.seasons ?? [], data?.matchups ?? [], postseasonStarts),
    [data?.seasons, data?.matchups, postseasonStarts],
  );

  const ledger = useMemo(
    () => buildLedger(owners, scopedMatchups, season),
    [owners, scopedMatchups, season],
  );

  const records = useMemo(
    () => buildRecordBook(owners, scopedMatchups, postseasonStarts),
    [owners, scopedMatchups, postseasonStarts],
  );

  if (error) {
    return (
      <Notice kind="alert" title="History unavailable">
        {error}
      </Notice>
    );
  }

  if (isLoading || !data) {
    return (
      <div className="space-y-2.5">
        <ModuleSkeleton title="Archive" rows={8} />
      </div>
    );
  }

  const seasonIds = volumes.map((volume) => volume.seasonId);
  const champions = CHAMPION_LORE.filter(
    (c) => season === "all" || c.year === season,
  );
  const teamNames = new Map(
    (data.seasons.find((s) => s.seasonId === season)?.teams ?? []).map((t) => [
      canonicalOwnerKey(t.ownerKey, t.ownerName, t.teamName),
      t.teamName,
    ]),
  );
  return (
    <div className="relative space-y-2.5">
      <div className="grid grid-cols-[1fr_1.2fr_1fr] items-center gap-1.5 sm:grid-cols-[auto_auto_auto] sm:justify-start">
        <select
          aria-label="Season"
          value={season}
          onChange={(e) =>
            setSeason(e.target.value === "all" ? "all" : Number(e.target.value))
          }
          className="h-11 min-w-0 bg-paper px-1 text-xs font-semibold"
        >
          <option value="all">All years</option>
          {seasonIds.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
        <select
          aria-label="Game scope"
          value={scope}
          onChange={(e) => setScope(e.target.value as Scope)}
          className="h-11 min-w-0 bg-paper px-1 text-xs font-semibold"
        >
          <option value="all">All games</option>
          <option value="regular">Regular</option>
          <option value="postseason">Postseason</option>
        </select>
        <select
          aria-label="History view"
          value={subView}
          onChange={(e) => setSubView(e.target.value as HistorySubView)}
          className="h-11 min-w-0 bg-butter px-1 text-xs font-bold"
        >
          <option value="archive">Records</option>
          <option value="h2h">H2H</option>
          <option value="waivers">Waivers</option>
        </select>
      </div>
      {subView === "archive" ? (
        <>
          {/* All-time Win % Table (shows PPG cleanly on mobile too) */}
          <Module
            title="Head-to-head record"
            status={
              champions.length ? (
                <span className="num bg-butter px-1 text-[11px] font-bold">
                  Rings
                </span>
              ) : undefined
            }
            featured
          >
            {ledger.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-ink-2">
                No games for these filters.
              </p>
            ) : (
              <table className="w-full table-fixed border-collapse text-left">
                <thead>
                  <tr className="border-b border-rule">
                    <th className="meta w-[28px] py-1 pl-2 pr-1 text-[8px] text-ink-3 sm:w-[36px]">
                      #
                    </th>
                    <th className="meta px-1.5 py-1 text-[8px] text-ink-3">
                      Owner
                    </th>
                    <th className="meta w-[48px] px-1 py-1 text-right text-[8px] text-ink-3 sm:w-[64px]">
                      W-L
                    </th>
                    <th className="meta w-[44px] px-1 py-1 text-right text-[8px] text-ink-3 sm:w-[60px]">
                      PCT
                    </th>
                    <th className="meta w-[46px] py-1 pl-1 pr-2 text-right text-[8px] text-ink-3 sm:w-[64px]">
                      PPG
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ledger.map((row, index) => {
                    const open = inspectedOwner === row.ownerKey;
                    const rings = champions
                      .filter((c) => c.ownerName === row.ownerName)
                      .map((c) => c.year);
                    const alias =
                      teamNames.get(row.ownerKey) ?? row.latestTeamName;
                    return (
                      <Fragment key={row.ownerKey}>
                        <tr
                          onClick={() =>
                            setInspectedOwner(open ? null : row.ownerKey)
                          }
                          className={cn(
                            "cursor-pointer border-b border-rule-2 last:border-b-0 hover:bg-paper-2",
                            open &&
                              "bg-paper-2 shadow-[inset_2.5px_0_0_var(--color-vec)]",
                          )}
                        >
                          <td className="num whitespace-nowrap py-1.5 pl-2 pr-1 text-[10.5px] text-ink-3">
                            {String(index + 1).padStart(2, "0")}
                          </td>
                          <td className="min-w-0 px-1.5 py-1.5">
                            <button
                              type="button"
                              aria-expanded={open}
                              className="flex min-h-8 w-full min-w-0 items-center text-left gap-1.5"
                            >
                              <EntryMark
                                logoURL={row.logoURL}
                                label={row.ownerName}
                                size="xs"
                              />
                              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                                <span className="block text-[12px] font-semibold leading-tight">
                                  {row.ownerName}
                                </span>
                                <span className="mt-0.5 block text-[10px] leading-tight text-ink-2">
                                  {rings.length > 0 && (
                                    <span
                                      className="num mr-1 inline-block bg-butter px-1 text-[11px] font-bold text-ink"
                                      aria-label={`${rings.length} championship${rings.length === 1 ? "" : "s"}`}
                                    >
                                      <svg
                                        aria-hidden="true"
                                        viewBox="0 0 16 16"
                                        width="13"
                                        height="13"
                                        className="mr-0.5 inline align-text-bottom"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.7"
                                      >
                                        <circle cx="8" cy="10" r="4.5" />
                                        <path
                                          d="M3 4 5 1h6l2 3-5 4z"
                                          fill="currentColor"
                                        />
                                      </svg>
                                      {rings.length}
                                    </span>
                                  )}
                                  {alias}
                                </span>
                              </span>
                            </button>
                          </td>
                          <td className="num whitespace-nowrap px-1 py-1.5 text-right text-[11.5px]">
                            {row.wins}-{row.losses}
                            {row.ties ? `-${row.ties}` : ""}
                          </td>
                          <td className="num whitespace-nowrap px-1 py-1.5 text-right text-[12px] font-bold">
                            {row.winPct.toFixed(3).replace(/^0/, "")}
                          </td>
                          <td className="num whitespace-nowrap py-1.5 pl-1 pr-2 text-right text-[11.5px] text-ink-2">
                            {row.pointsPerGame.toFixed(1)}
                          </td>
                        </tr>
                        {open ? (
                          <tr>
                            <td colSpan={5} className="p-0">
                              <OwnerSeasons
                                key={`${row.ownerKey}-${season}-${scope}`}
                                owner={row.ownerKey}
                                name={row.ownerName}
                                games={scopedMatchups}
                                seasons={data.seasons}
                                starts={postseasonStarts}
                                rings={rings}
                              />
                            </td>
                          </tr>
                        ) : null}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            )}
          </Module>

          {champions.length > 0 && (
            <details className="pcb-obsidian border border-white/20 text-paper">
              <summary className="meta flex min-h-11 items-center justify-between gap-1 px-3 font-bold">
                <span>Champions</span>
                <span className="num ml-auto text-xs text-butter">
                  {champions.length === 1
                    ? champions[0].ownerName
                    : champions.at(-1)?.year + "–" + champions[0].year}
                </span>
              </summary>
              {champions.map((c) => (
                <details key={c.year} className="border-t border-white/20">
                  <summary className="flex min-h-11 items-center gap-2 px-3 text-xs">
                    <span className="num text-butter">{c.year}</span>
                    <span className="mr-auto font-bold">{c.ownerName}</span>
                  </summary>
                  <ReceiptDrawer teamOrOwner={c.ownerName} />
                </details>
              ))}
            </details>
          )}
          {/* Collapsible Record Book */}
          <section className="module bg-paper-0">
            <button
              type="button"
              onClick={() => setRecordsOpen((prev) => !prev)}
              aria-expanded={recordsOpen}
              className="flex w-full cursor-pointer items-center justify-between px-2.5 py-2 text-left hover:bg-paper-2"
            >
              <span className="meta font-bold text-ink">RECORD BOOK</span>
              <span className="num text-[9.5px] text-ink-2">
                {records.length} {recordsOpen ? "−" : "+"}
              </span>
            </button>
            {recordsOpen ? (
              <ul className="grid divide-y divide-rule-2 border-t border-rule sm:grid-cols-2 sm:divide-y-0">
                {records.map((record) => (
                  <li
                    key={record.id}
                    className="border-rule-2 px-2.5 py-2 sm:border-b sm:odd:border-r"
                  >
                    <p className="meta text-[8.5px] text-ink-3">
                      {record.label}
                    </p>
                    <p className="num mt-0.5 text-lg font-bold leading-tight text-ink">
                      {record.value}{" "}
                      {record.unit ? (
                        <span className="text-[10px] font-normal text-ink-3">
                          {record.unit}
                        </span>
                      ) : null}
                    </p>
                    <p className="[overflow-wrap:anywhere] text-[11.5px] font-semibold">
                      {record.holder}
                    </p>
                    <p className="num text-[9px] text-ink-3">{record.detail}</p>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          <details className="border border-white/20 text-paper">
            <summary className="meta flex min-h-11 items-center justify-between px-3 font-bold">
              Building the American dream
            </summary>
            <div className="grid items-center sm:grid-cols-2">
              <img
                src="/lore/zach-american-dream-collage.png"
                width={480}
                height={270}
                alt=""
                className="w-full"
              />
              <ReceiptDrawer teamOrOwner="Zach Noller" />
            </div>
          </details>
        </>
      ) : null}

      {subView === "h2h" ? (
        <RivalryDossier
          owners={owners}
          matchups={scopedMatchups}
          postseasonStarts={postseasonStarts}
          logoSeason={season}
        />
      ) : null}

      {subView === "waivers" ? (
        <WaiverSection
          owners={owners}
          season={season}
          scope={scope}
          postseasonStarts={postseasonStarts}
        />
      ) : null}
    </div>
  );
}
