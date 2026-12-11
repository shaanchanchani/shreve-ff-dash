/* eslint-disable @next/next/no-img-element */
"use client";

import { Fragment, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useLeagueHistorySummary } from "@/hooks/use-league-history";
import { Module } from "@/components/ui/module";
import { Notice } from "@/components/ui/notice";
import { EntryMark } from "@/components/common/entry-mark";
import { TopSeamBezier } from "@/components/common/lore-bits";
import { ReceiptDrawer } from "@/components/common/receipt-drawer";
import { ModuleSkeleton } from "@/components/dashboard/skeletons";
import { CHAMPION_LORE } from "@/data/league-lore";
import { aggregateOwners } from "@/lib/owner-utils";
import {
  buildLedger,
  buildRecordBook,
  buildVolumes,
  derivePostseasonStart,
  filterByScope,
  selectLogo,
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
type SpecimenMode = "editorial" | "raw" | "scan" | "wire";

export function Archive() {
  const { data, error, isLoading } = useLeagueHistorySummary();
  const [season, setSeason] = useState<SeasonFilter>("all");
  const [scope, setScope] = useState<Scope>("all");
  const [subView, setSubView] = useState<HistorySubView>("archive");
  const [inspectedOwner, setInspectedOwner] = useState<string | null>(null);
  const [inspectedChamp, setInspectedChamp] = useState<string | null>(null);
  const [recordsOpen, setRecordsOpen] = useState(false);
  const [specimensOpen, setSpecimensOpen] = useState(true);
  const [specMode, setSpecMode] = useState<SpecimenMode>("editorial");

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
  const champAvatar = (ownerName: string) => {
    for (const owner of owners.values()) {
      if (owner.ownerName.toLowerCase() === ownerName.toLowerCase()) {
        return selectLogo(owner, season);
      }
    }
    return undefined;
  };

  return (
    <div className="relative space-y-2.5">
      <TopSeamBezier />

      {/* Single compact control bar: Season + Scope + 3 sub-view tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border border-ink bg-paper-0 px-2.5 py-2">
        <div className="flex flex-wrap items-center gap-1">
          <label htmlFor="hist-season" className="sr-only">
            Season
          </label>
          <select
            id="hist-season"
            value={String(season)}
            onChange={(e) =>
              setSeason(e.target.value === "all" ? "all" : Number(e.target.value))
            }
            className="num h-7 border border-ink bg-paper px-1.5 text-[10px] font-bold text-ink"
          >
            <option value="all">ALL ({seasonIds.length} YRS)</option>
            {seasonIds.map((id) => (
              <option key={id} value={String(id)}>
                {id}
              </option>
            ))}
          </select>

          <div
            role="group"
            aria-label="Game scope"
            className="inline-flex h-7 border border-ink bg-paper"
          >
            {(
              [
                ["all", "ALL"],
                ["regular", "REG"],
                ["postseason", "PO"],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                aria-pressed={scope === val}
                onClick={() => setScope(val)}
                className={cn(
                  "num cursor-pointer px-2 text-[9px] font-bold border-l first:border-l-0 border-ink",
                  scope === val
                    ? "bg-obsidian text-paper"
                    : "text-ink-2 hover:bg-paper-2",
                )}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div
          role="group"
          aria-label="History view"
          className="inline-flex h-7 border border-ink bg-paper"
        >
          {(
            [
              ["archive", "ARCHIVE"],
              ["h2h", "H2H"],
              ["waivers", "WAIVERS"],
            ] as const
          ).map(([val, lbl]) => (
            <button
              key={val}
              type="button"
              aria-pressed={subView === val}
              onClick={() => setSubView(val)}
              className={cn(
                "num cursor-pointer px-2.5 text-[9px] font-bold border-l first:border-l-0 border-ink",
                subView === val
                  ? "bg-obsidian text-paper"
                  : "text-ink-2 hover:bg-paper-2",
              )}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {subView === "archive" ? (
        <>
          {/* 4-Era Fidelity Degradation Champion Cards */}
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {CHAMPION_LORE.map((champ) => {
              const active = inspectedChamp === champ.ownerName;
              const styleMap = {
                pcb: "pcb-obsidian border border-ink",
                halftone:
                  "border border-ink bg-paper-0 shadow-[2px_2px_0_var(--color-danger-ink)]",
                scanline: "scanlines border border-ink/50 bg-paper-2",
                raw: "border-2 border-[#808080] bg-white font-serif",
              }[champ.tier];

              return (
                <button
                  key={champ.year}
                  type="button"
                  onClick={() =>
                    setInspectedChamp(active ? null : champ.ownerName)
                  }
                  className={cn(
                    "cursor-pointer p-2 text-left transition-transform hover:-translate-y-px",
                    styleMap,
                  )}
                >
                  <div
                    className={cn(
                      "meta text-[8.5px]",
                      champ.tier === "pcb"
                        ? "pcb-muted text-[#e6c675]"
                        : "text-ink-2",
                    )}
                  >
                    {champ.year} {"//"} {champ.mode}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <EntryMark
                      logoURL={champAvatar(champ.ownerName)}
                      label={champ.ownerName}
                      size="xs"
                    />
                    <span
                      className={cn(
                        "truncate text-[12px] font-bold",
                        champ.tier === "pcb" ? "pcb-ink text-paper" : "text-ink",
                      )}
                    >
                      {champ.ownerName}
                    </span>
                  </div>
                    <div
                      className={cn(
                        "num mt-1 truncate text-[9px]",
                        champ.tier === "pcb"
                          ? "pcb-muted text-paper/85"
                          : "text-ink-2",
                      )}
                    >
                      {champ.note}
                    </div>
                </button>
              );
            })}
          </div>

          {inspectedChamp ? (
            <ReceiptDrawer
              teamOrOwner={inspectedChamp}
              headerLabel={`CHAMPION RECEIPT // ${inspectedChamp.toUpperCase()}`}
              className="border border-ink"
            />
          ) : null}

          {/* All-time Win % Table (shows PPG cleanly on mobile too) */}
          <Module
            title="All-time record"
            qualifier={`${ledger.length} owners · Tap row for quote`}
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
                    <th className="meta px-1.5 py-1 text-[8px] text-ink-3">Owner</th>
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
                    const open = inspectedOwner === row.ownerName;
                    return (
                      <Fragment key={row.ownerKey}>
                        <tr
                          onClick={() =>
                            setInspectedOwner(open ? null : row.ownerName)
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
                            <div className="flex min-w-0 items-center gap-1.5">
                              <EntryMark
                                logoURL={row.logoURL}
                                label={row.ownerName}
                                size="xs"
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[12px] font-semibold leading-tight">
                                  {row.ownerName}
                                </span>
                                <span className="num block truncate text-[8.5px] text-ink-3">
                                  {row.latestTeamName} · {row.seasonsParticipated}S
                                </span>
                              </span>
                            </div>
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
                              <ReceiptDrawer
                                teamOrOwner={row.ownerName}
                                footer={`${row.wins}-${row.losses} (${(row.winPct * 100).toFixed(1)}%) · ${row.pointsPerGame.toFixed(1)} PPG`}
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
                {records.length} RECORDS {recordsOpen ? "▾" : "▸"}
              </span>
            </button>
            {recordsOpen ? (
              <ul className="grid divide-y divide-rule-2 border-t border-rule sm:grid-cols-2 sm:divide-y-0">
                {records.map((record) => (
                  <li
                    key={record.id}
                    className="border-rule-2 px-2.5 py-2 sm:border-b sm:odd:border-r"
                  >
                    <p className="meta text-[8.5px] text-ink-3">{record.label}</p>
                    <p className="num mt-0.5 text-lg font-bold leading-tight text-ink">
                      {record.value}{" "}
                      {record.unit ? (
                        <span className="text-[10px] font-normal text-ink-3">
                          {record.unit}
                        </span>
                      ) : null}
                    </p>
                    <p className="truncate text-[11.5px] font-semibold">
                      {record.holder}
                    </p>
                    <p className="num text-[9px] text-ink-3">{record.detail}</p>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          {/* Collapsible Specimen Archive // Zach Noller */}
          <section className="lore-block border border-ink bg-obsidian text-paper">
            <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-2">
              <button
                type="button"
                onClick={() => setSpecimensOpen((prev) => !prev)}
                aria-expanded={specimensOpen}
                className="meta cursor-pointer font-bold text-paper"
              >
                SPECIMEN ARCHIVE // ZACH NOLLER (#1) {specimensOpen ? "▾" : "▸"}
              </button>
              {specimensOpen ? (
                <div className="flex gap-1">
                  {(
                    [
                      ["editorial", "EDITORIAL"],
                      ["raw", "RAW"],
                      ["scan", "SCAN"],
                      ["wire", "WIRE"],
                    ] as const
                  ).map(([m, lbl]) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setSpecMode(m)}
                      className={cn(
                        "num cursor-pointer border px-1.5 py-0.5 text-[8px] font-semibold",
                        specMode === m
                          ? "border-vec bg-vec text-white"
                          : "border-white/25 text-paper/75 hover:text-paper",
                      )}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {specimensOpen ? (
              <div className="space-y-2 border-t border-white/15 p-2.5">
                <div className="relative h-40 overflow-hidden border border-white/25">
                  <img
                    src="/lore/zach-american-dream-collage.png"
                    alt="Building the American Dream Collage"
                    width={680}
                    height={160}
                    decoding="async"
                    onClick={() =>
                      setInspectedChamp((prev) =>
                        prev === "Zach Noller" ? null : "Zach Noller",
                      )
                    }
                    className={cn(
                      "h-full w-full cursor-pointer object-cover object-left transition-[filter]",
                      specMode === "editorial" && "contrast-110 saturate-[0.42]",
                      specMode === "raw" && "saturate-100",
                      specMode === "scan" && "grayscale contrast-125",
                      specMode === "wire" && "grayscale invert contrast-125",
                    )}
                  />
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    {
                      src: "/lore/zach-ps1-driver.png",
                      label: "A1 // 1998_GOURAUD",
                    },
                    {
                      src: "/lore/zach-dither-bust.png",
                      label: "A2 // RGB_DITHER",
                    },
                    {
                      src: "/lore/zach-moire-cutout.png",
                      label: "A3 // LCD_MOIRE",
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="border border-white/20 bg-white/[0.03] p-1"
                    >
                      <div className="alpha-board mb-1 flex h-16 items-center justify-center overflow-hidden">
                        <img
                          src={item.src}
                          alt={item.label}
                          width={60}
                          height={60}
                          decoding="async"
                          className="max-h-14 w-auto object-contain"
                        />
                      </div>
                      <p className="num truncate text-[8px] text-paper/75">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </section>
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
