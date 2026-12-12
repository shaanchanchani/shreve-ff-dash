"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Module } from "@/components/ui/module";
import { Tag } from "@/components/ui/tag";
import { EntryMark } from "@/components/common/entry-mark";
import type { NewsletterIssue } from "@/data/newsletter-2026-w14";
import { Week13Microscope } from "@/components/newsletter/week13-microscope";
import { PlayoffOddsChart } from "@/components/newsletter/playoff-odds-chart";
import { PlayoffMachine } from "@/components/newsletter/playoff-machine";
import { SeasonBumpChart } from "@/components/newsletter/season-bump-chart";
import { DominanceMatrix } from "@/components/newsletter/dominance-matrix";
import { ScoringDna } from "@/components/newsletter/scoring-dna";
import { MatchupsAndPrizes } from "@/components/newsletter/matchups-and-prizes";

const JUMP_LINKS = [
  { href: "#my-team", label: "Rooting guide" },
  { href: "#shockwave", label: "0.06 Swing" },
  { href: "#odds", label: "Playoff odds" },
  { href: "#machine", label: "Playoff machine" },
  { href: "#trends", label: "Rank history" },
  { href: "#luck", label: "Schedule luck" },
  { href: "#dna", label: "Scoring" },
  { href: "#matchups", label: "Matchups" },
  { href: "#prizes", label: "Prizes" },
] as const;

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function currentSection() {
  return (
    JUMP_LINKS.find((item) => item.href === window.location.hash)?.href ??
    "#my-team"
  );
}

function subscribeTeam(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

export function NewsletterEdition({ issue }: { issue: NewsletterIssue }) {
  const storageKey = "shreve.team." + issue.seasonYear;
  const savedTeam = useSyncExternalStore(
    subscribeTeam,
    () => {
      try {
        return Number(window.localStorage.getItem(storageKey));
      } catch {
        return 0;
      }
    },
    () => 0,
  );
  const [inspected, inspect] = useState<number | null>(null);
  const selectedRosterId =
    inspected ??
    (issue.teams.some((t) => t.rosterId === savedTeam) ? savedTeam : 11);

  const selectedTeam = useMemo(
    () =>
      issue.teams.find((t) => t.rosterId === selectedRosterId) ??
      issue.teams[0],
    [issue.teams, selectedRosterId],
  );

  const handleSelectRoster = (rosterId: number) => {
    inspect(rosterId);
  };

  const section = useSyncExternalStore(
    subscribe,
    currentSection,
    () => "#my-team",
  );

  const next =
    JUMP_LINKS[
      (JUMP_LINKS.findIndex((item) => item.href === section) + 1) %
        JUMP_LINKS.length
    ];

  return (
    <article className="issue mx-auto max-w-[900px]">
      <header className="mb-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-white">
          <h2 className="text-[17px] font-bold">
            W{issue.weekNumber} · Pregame
          </h2>
          <time className="num text-[11px] text-paper/75">
            {issue.publishDate}
          </time>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-1.5">
          <select
            aria-label="Newsletter section"
            value={section}
            onChange={(event) => {
              window.location.hash = event.target.value;
              window.scrollTo(0, 0);
            }}
            className="h-11 w-full min-w-0 bg-butter px-2 text-[13px] font-bold"
          >
            {JUMP_LINKS.map((item) => (
              <option key={item.href} value={item.href}>
                {item.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Team"
            className="h-11 w-full min-w-0 bg-paper-0 px-2 text-[13px] font-bold"
            value={selectedTeam.rosterId}
            onChange={(event) => {
              const id = Number(event.target.value);
              handleSelectRoster(id);
              // Only an explicit picker choice lasts beyond this visit.
              try {
                window.localStorage.setItem(storageKey, String(id));
              } catch {
                /* Storage is optional. */
              }
            }}
          >
            {issue.teams.map((team) => (
              <option key={team.rosterId} value={team.rosterId}>
                #{team.seed} {team.shortName}
              </option>
            ))}
          </select>
        </div>
      </header>

      <div hidden={section !== "#my-team"} className="space-y-3">
        <section className="bg-paper-0">
          <div className="data-grid flex flex-wrap items-center gap-3 p-3">
            <EntryMark
              logoURL={selectedTeam.logoURL ?? undefined}
              label={selectedTeam.teamName}
              size="lg"
            />
            <div className="min-w-[155px] flex-1">
              <h3 className="w-fit bg-iris text-lg font-bold leading-tight">
                {selectedTeam.teamName}
              </h3>
              <p className="num w-fit bg-iris text-xs">
                {selectedTeam.wins}–{selectedTeam.losses} ·{" "}
                {selectedTeam.pf.toFixed(2)} PF
              </p>
            </div>
            <Tag variant="signal">{selectedTeam.rootingGuide.statusLabel}</Tag>
          </div>
          <div className="px-3 pb-3 pt-0.5">
            {selectedTeam.rootingGuide.lineupAlert ? (
              <div className="mt-2.5 border border-danger-ink bg-paper px-2.5 py-1.5 text-xs font-semibold text-danger-ink">
                ⚠ {selectedTeam.rootingGuide.lineupAlert}
              </div>
            ) : null}

            <p className="mt-2.5 text-sm font-semibold text-ink">
              {selectedTeam.rootingGuide.headline}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink-2">
              {selectedTeam.rootingGuide.summary}
            </p>

            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              <div className="border border-rule bg-paper p-2">
                <p className="meta mb-1 text-positive-ink">Root For</p>
                <ul className="space-y-1 text-xs text-ink">
                  {selectedTeam.rootingGuide.rootFor.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div className="border border-rule bg-paper p-2">
                <p className="meta mb-1 text-danger-ink">Root Against</p>
                <ul className="space-y-1 text-xs text-ink">
                  {selectedTeam.rootingGuide.rootAgainst.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
        <Module title="Week 13 in three plays">
          <div className="grid divide-y divide-rule-2 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            <div className="p-3">
              <p className="meta text-danger-ink">1 · The 0.06-Pt Cliff</p>
              <p className="mt-1 text-sm font-semibold text-ink">
                99.90 vs. 99.84 flipped two full games
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-2">
                Zach cleared the 99.87 median by +0.03 to lock #1; Oscar missed
                by −0.03, snapping a 12-game streak and dropping to #6 despite
                #1 PF (1696.94).
              </p>
            </div>
            <div className="p-3">
              <p className="meta text-positive-ink">2 · Survivor Crowned</p>
              <p className="mt-1 text-sm font-semibold text-ink">
                Mike survives Aidan’s 72.82 crash
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-2">
                One week after dropping a season-high 181.02, Thieneman Square
                collapsed to 72.82 — handing Mike the $10 Survivor crown even in
                an 0–2 week.
              </p>
            </div>
            <div className="p-3">
              <p className="meta text-signal-ink">3 · Last Place Spoiler</p>
              <p className="mt-1 text-sm font-semibold text-ink">
                jdewane04 erupts for 154.16 Wk 13 High
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-2">
                Entering 0–12 vs the median, Joe beat Shaan and won $10. Now Joe
                gets #3 Mike in Week 14 while all four past champs hold Top-6
                seeds.
              </p>
            </div>
          </div>
        </Module>
      </div>
      <section hidden={section !== "#shockwave"}>
        <Week13Microscope
          issue={issue}
          selectedRosterId={selectedRosterId}
          onSelectRoster={handleSelectRoster}
        />
      </section>

      <section hidden={section !== "#odds"}>
        <PlayoffOddsChart
          teams={issue.teams}
          selectedRosterId={selectedRosterId}
          onSelectRoster={handleSelectRoster}
        />
      </section>

      <section hidden={section !== "#machine"}>
        <PlayoffMachine
          issue={issue}
          selectedRosterId={selectedRosterId}
          onSelectRoster={handleSelectRoster}
        />
      </section>

      <div>
        <section hidden={section !== "#trends"}>
          <SeasonBumpChart
            teams={issue.teams}
            selectedRosterId={selectedRosterId}
            onSelectRoster={handleSelectRoster}
          />
        </section>
        <section hidden={section !== "#luck"}>
          <DominanceMatrix
            teams={issue.teams}
            selectedRosterId={selectedRosterId}
            onSelectRoster={handleSelectRoster}
          />
        </section>
      </div>

      <section hidden={section !== "#dna"}>
        <ScoringDna
          issue={issue}
          selectedRosterId={selectedRosterId}
          onSelectRoster={handleSelectRoster}
        />
      </section>

      {/* MATCHUPS + PRIZES */}
      <MatchupsAndPrizes
        section={section}
        issue={issue}
        selectedRosterId={selectedRosterId}
        onSelectRoster={handleSelectRoster}
      />

      <footer className="mt-3 flex items-center justify-end gap-2 text-xs text-paper">
        <a
          className="flex min-h-10 items-center font-bold text-butter"
          href={next.href}
          onClick={() => window.scrollTo(0, 0)}
        >
          {next.label} →
        </a>
      </footer>
    </article>
  );
}
