"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Masthead } from "@/components/shell/masthead";
import { Module } from "@/components/ui/module";
import { Tag } from "@/components/ui/tag";
import { EntryMark } from "@/components/common/entry-mark";
import type { NewsletterIssue } from "@/data/newsletter-2026-w14";
import { formatTeamGuideShareText } from "@/lib/newsletter-model";
import { Week13Microscope } from "@/components/newsletter/week13-microscope";
import { PlayoffOddsChart } from "@/components/newsletter/playoff-odds-chart";
import { PlayoffMachine } from "@/components/newsletter/playoff-machine";
import { SeasonBumpChart } from "@/components/newsletter/season-bump-chart";
import { DominanceMatrix } from "@/components/newsletter/dominance-matrix";
import { ScoringDna } from "@/components/newsletter/scoring-dna";
import { MatchupsAndPrizes } from "@/components/newsletter/matchups-and-prizes";
import { cn } from "@/lib/utils";

const JUMP_LINKS = [
  { href: "#my-team", label: "My Team" },
  { href: "#shockwave", label: "0.06 Swing" },
  { href: "#odds", label: "Odds" },
  { href: "#machine", label: "Machine" },
  { href: "#trends", label: "Trends" },
  { href: "#luck", label: "Dominance" },
  { href: "#dna", label: "DNA" },
  { href: "#matchups", label: "Matchups" },
  { href: "#prizes", label: "Prizes" },
] as const;

/**
 * Interactive mobile-first broadsheet newsletter for Week 14.
 * Selecting a team in the Pick Your Team rail synchronizes highlights across
 * all six charts and personalizes the rooting & bye-alert card.
 */
export function NewsletterEdition({ issue }: { issue: NewsletterIssue }) {
  // Default to #7 bubble team (joeylovee) or #6 Oscar? Let's default to #7 Joey (most dramatic Week 14 path).
  const [selectedRosterId, setSelectedRosterId] = useState<number>(11);
  const [copiedGuide, setCopiedGuide] = useState(false);

  const selectedTeam = useMemo(
    () =>
      issue.teams.find((t) => t.rosterId === selectedRosterId) ??
      issue.teams[0],
    [issue.teams, selectedRosterId],
  );

  const handleSelectRoster = (rosterId: number) => {
    setSelectedRosterId(rosterId);
    setCopiedGuide(false);
  };

  const handleCopyGuide = async () => {
    try {
      await navigator.clipboard.writeText(
        formatTeamGuideShareText(selectedTeam),
      );
      setCopiedGuide(true);
      setTimeout(() => setCopiedGuide(false), 2000);
    } catch {
      setCopiedGuide(false);
    }
  };

  return (
    <div className="space-y-5">
      <Masthead
        eyebrow={`${issue.volume} · ${issue.publishDate} · ${issue.tnfKickoff}`}
        status={<Tag variant="alert">Week 14 Finale</Tag>}
        title={issue.title}
        standfirst={issue.formatSummary}
        facts={[
          { label: "Games Left", value: "2", hint: "H2H + Median" },
          { label: "Playoffs", value: "Top 6", hint: "2 Byes" },
          { label: "Survivor", value: "Mike", hint: "Decided W13" },
          { label: "Byes", value: issue.byeTeams.join(" / "), hint: "Week 14" },
        ]}
      />

      {/* Mobile Quick-Jump Anchor Strip */}
      <nav
        aria-label="Newsletter sections"
        className="sticky top-[39px] z-30 -mx-4 border-y border-rule bg-paper/95 px-4 py-1.5 backdrop-blur-xs md:top-[49px] lg:mx-0 lg:px-2"
      >
        <div className="flex gap-1.5 overflow-x-auto scroll-rail">
          {JUMP_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="meta shrink-0 border border-rule bg-paper px-2.5 py-1.5 text-ink-2 transition-colors hover:border-ink hover:bg-ink hover:text-paper"
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      {/* PICK YOUR TEAM + PERSONAL ROOTING GUIDE */}
      <section id="my-team" className="scroll-mt-24">
        <Module
          title="Pick Your Team — Week 14 Rooting & Bye Guide"
          qualifier="Syncs Across Every Chart Below"
          featured
          status={
            <button
              type="button"
              onClick={handleCopyGuide}
              className="meta min-h-[28px] border border-signal-ink px-2 py-0.5 text-signal-ink hover:bg-signal hover:text-paper"
            >
              {copiedGuide ? "Copied!" : "Copy Guide"}
            </button>
          }
        >
          <div className="space-y-3 p-3">
            {/* Horizontal touch pill rail */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scroll-rail">
              {issue.teams.map((team) => {
                const isSelected = team.rosterId === selectedTeam.rosterId;
                return (
                  <button
                    key={team.rosterId}
                    type="button"
                    onClick={() => handleSelectRoster(team.rosterId)}
                    className={cn(
                      "flex min-h-[42px] shrink-0 items-center gap-2 border px-2.5 py-1 text-left transition-colors",
                      isSelected
                        ? "border-ink bg-ink text-paper"
                        : "border-rule bg-paper text-ink hover:border-ink",
                    )}
                  >
                    <EntryMark
                      logoURL={team.logoURL ?? undefined}
                      label={team.teamName}
                      size="xs"
                    />
                    <div>
                      <p className="text-xs font-semibold leading-tight">
                        #{team.seed} {team.shortName}
                      </p>
                      <p
                        className={cn(
                          "num text-[0.625rem] leading-tight",
                          isSelected ? "text-paper/80" : "text-ink-3",
                        )}
                      >
                        {team.wins}–{team.losses}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Team Card */}
            <div className="border border-ink bg-paper-2 p-3">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-rule pb-2">
                <div className="flex items-center gap-2.5">
                  <EntryMark
                    logoURL={selectedTeam.logoURL ?? undefined}
                    label={selectedTeam.teamName}
                    size="md"
                  />
                  <div>
                    <p className="text-base font-bold leading-tight text-ink">
                      #{selectedTeam.seed} {selectedTeam.teamName}{" "}
                      <span className="text-xs font-normal text-ink-2">
                        ({selectedTeam.ownerName})
                      </span>
                    </p>
                    <p className="num text-xs text-ink-2">
                      {selectedTeam.wins}–{selectedTeam.losses} (H2H{" "}
                      {selectedTeam.h2hWins}–{selectedTeam.h2hLosses}, Med{" "}
                      {selectedTeam.medWins}–{selectedTeam.medLosses}) ·{" "}
                      {selectedTeam.pf.toFixed(2)} PF · Strk {selectedTeam.streak}
                    </p>
                  </div>
                </div>
                <Tag
                  variant={
                    selectedTeam.simOdds.byePct >= 99
                      ? "signal"
                      : selectedTeam.simOdds.playoffPct >= 50
                        ? "settled"
                        : selectedTeam.simOdds.playoffPct > 0
                          ? "open"
                          : "out"
                  }
                >
                  {selectedTeam.rootingGuide.statusLabel}
                </Tag>
              </div>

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
          </div>
        </Module>
      </section>

      {/* WIRE DISPATCH: 3 THINGS THAT BROKE WEEK 13 */}
      <Module title="Wire Dispatch · 3 Things That Broke Week 13" qualifier="Editorial Summary">
        <div className="grid divide-y divide-rule-2 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          <div className="p-3">
            <p className="meta text-danger-ink">1 · The 0.06-Pt Cliff</p>
            <p className="mt-1 text-sm font-semibold text-ink">
              99.90 vs. 99.84 flipped two full games
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink-2">
              Zach cleared the 99.87 median by +0.03 to lock #1; Oscar missed by
              −0.03, snapping a 12-game streak and dropping to #6 despite #1 PF
              (1696.94).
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

      {/* VIZ 1: WEEK 13 0.06 SHOCKWAVE */}
      <section id="shockwave" className="scroll-mt-24">
        <Week13Microscope
          issue={issue}
          selectedRosterId={selectedRosterId}
          onSelectRoster={handleSelectRoster}
        />
      </section>

      {/* VIZ 2: PLAYOFF & BYE ODDS */}
      <section id="odds" className="scroll-mt-24">
        <PlayoffOddsChart
          teams={issue.teams}
          selectedRosterId={selectedRosterId}
          onSelectRoster={handleSelectRoster}
        />
      </section>

      {/* VIZ 3: INTERACTIVE PLAYOFF MACHINE */}
      <section id="machine" className="scroll-mt-24">
        <PlayoffMachine
          issue={issue}
          selectedRosterId={selectedRosterId}
          onSelectRoster={handleSelectRoster}
        />
      </section>

      {/* VIZ 4 & 5: BUMP CHART + DOMINANCE MATRIX */}
      <div className="grid gap-4 lg:grid-cols-12">
        <section id="trends" className="scroll-mt-24 lg:col-span-6">
          <SeasonBumpChart
            teams={issue.teams}
            selectedRosterId={selectedRosterId}
            onSelectRoster={handleSelectRoster}
          />
        </section>
        <section id="luck" className="scroll-mt-24 lg:col-span-6">
          <DominanceMatrix
            teams={issue.teams}
            selectedRosterId={selectedRosterId}
            onSelectRoster={handleSelectRoster}
          />
        </section>
      </div>

      {/* VIZ 6: SCORING DNA HEATMAP & VOLATILITY */}
      <section id="dna" className="scroll-mt-24">
        <ScoringDna
          issue={issue}
          selectedRosterId={selectedRosterId}
          onSelectRoster={handleSelectRoster}
        />
      </section>

      {/* MATCHUPS + PRIZES */}
      <MatchupsAndPrizes
        issue={issue}
        selectedRosterId={selectedRosterId}
        onSelectRoster={handleSelectRoster}
      />

      {/* FOOTER DATA NOTE & LINKS */}
      <footer className="border-t border-rule pt-3 text-xs text-ink-3">
        <p>{issue.convexLagNote}</p>
        <div className="mt-2 flex flex-wrap gap-3">
          <Link href="/playoffs" className="meta text-signal-ink hover:underline">
            Bracket &amp; Standings →
          </Link>
          <Link href="/survivor" className="meta text-signal-ink hover:underline">
            Survivor Log →
          </Link>
          <Link href="/weekly" className="meta text-signal-ink hover:underline">
            Weekly Highs →
          </Link>
          <Link href="/history" className="meta text-signal-ink hover:underline">
            All-Time History →
          </Link>
        </div>
      </footer>
    </div>
  );
}
