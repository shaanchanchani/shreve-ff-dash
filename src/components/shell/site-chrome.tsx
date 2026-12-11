"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useRelativeAge, useSystemStatus } from "@/hooks/use-system-status";
import { useUiMode } from "@/components/shell/ui-mode-context";
import { DevontaDrift, ScaffoldingNodes } from "@/components/common/lore-bits";

const SECTIONS: ReadonlyArray<{
  href: string;
  label: string;
}> = [
  { href: "/", label: "Prizes" },
  { href: "/playoffs", label: "Playoffs" },
  { href: "/weekly", label: "Weekly" },
  { href: "/survivor", label: "Survivor" },
  { href: "/history", label: "History" },
  { href: "/newsletter", label: "News" },
];

const isActive = (pathname: string | null, href: string) =>
  href === "/" ? pathname === "/" : Boolean(pathname?.startsWith(href));

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const status = useSystemStatus();
  const age = useRelativeAge(status.generatedAt);
  const { scaffolding, toggleScaffolding, signalOnly, setSignalOnly } =
    useUiMode();

  useEffect(() => {
    if (typeof window !== "undefined" && !window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [pathname]);

  const weekBadge =
    status.weeksLogged > 0
      ? `W${status.weeksLogged}`
      : String(status.seasonYear);

  return (
    <div
      className={cn(
        "shreve-stage min-h-screen overflow-x-clip",
        !scaffolding && "no-scaffolding",
        signalOnly && "signal-only",
      )}
    >
      <a
        href="#main"
        className="meta sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:border focus:border-ink focus:bg-paper-0 focus:px-3 focus:py-2"
      >
        Skip to content
      </a>

      {/* Fixed-height single-line bar (zero CLS across desktop & 390px mobile) */}
      <header className="sticky top-0 z-40 border-b border-ink bg-paper">
        <div className="relative mx-auto flex h-9 w-full max-w-[1040px] items-center justify-between gap-2 px-2.5 sm:h-10 sm:px-4">
          <ScaffoldingNodes className="hidden sm:block" />

          <div className="flex min-w-0 items-baseline gap-2">
            <Link
              href="/"
              className="shrink-0"
              aria-label="Shreve League — prizes"
            >
              <span className="display text-[13px] tracking-[-0.03em] text-ink sm:text-[15px]">
                SHREVE // {weekBadge}
              </span>
            </Link>
            <span className="num hidden whitespace-nowrap text-[9px] text-ink-2 lg:inline">
              {status.seasonYear}
              {age ? ` · SYNC ${age}` : ""}
            </span>
          </div>

          <nav aria-label="Sections" className="hidden md:block">
            <ul className="flex items-center gap-0.5">
              {SECTIONS.map((section) => {
                const active = isActive(pathname, section.href);
                return (
                  <li key={section.href}>
                    <Link
                      href={section.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "meta relative flex h-7 items-center border px-2.5 text-[9.5px] transition-colors",
                        active
                          ? "border-ink bg-obsidian font-semibold text-paper"
                          : "border-transparent text-ink-2 hover:border-rule hover:bg-paper-2 hover:text-ink",
                      )}
                    >
                      {active ? <ScaffoldingNodes /> : null}
                      {section.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Zero-CLS fixed-width global view toggles */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={toggleScaffolding}
              aria-pressed={scaffolding}
              className={cn(
                "num inline-flex h-[22px] min-w-[76px] cursor-pointer items-center justify-center gap-1 border px-1.5 text-[8px] font-semibold leading-none sm:h-6 sm:min-w-[114px] sm:px-2 sm:text-[8.5px]",
                scaffolding
                  ? "border-ink bg-paper-0 text-ink"
                  : "border-rule bg-paper-2 text-ink-2",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "inline-block h-1.5 w-1.5 shrink-0",
                  scaffolding ? "bg-vec" : "bg-ink-3",
                )}
              />
              <span className="hidden sm:inline">
                {scaffolding ? "SCAFFOLDING: ON" : "SCAFFOLDING: OFF"}
              </span>
              <span className="sm:hidden">
                {scaffolding ? "SCAFF: ON" : "SCAFF: OFF"}
              </span>
            </button>

            <div
              role="group"
              aria-label="Visual density mode"
              className="inline-flex h-[22px] border border-ink bg-paper-0 sm:h-6"
            >
              <button
                type="button"
                aria-pressed={!signalOnly}
                onClick={() => setSignalOnly(false)}
                className={cn(
                  "num min-w-[34px] cursor-pointer px-1.5 text-[8px] font-semibold leading-none sm:min-w-[56px] sm:px-2 sm:text-[8.5px]",
                  !signalOnly
                    ? "bg-obsidian text-paper"
                    : "text-ink-2 hover:bg-paper-2",
                )}
              >
                <span className="hidden sm:inline">MAXIMAL</span>
                <span className="sm:hidden">MAX</span>
              </button>
              <button
                type="button"
                aria-pressed={signalOnly}
                onClick={() => setSignalOnly(true)}
                className={cn(
                  "num min-w-[34px] cursor-pointer border-l border-ink px-1.5 text-[8px] font-semibold leading-none sm:min-w-[68px] sm:px-2 sm:text-[8.5px]",
                  signalOnly
                    ? "bg-obsidian text-paper"
                    : "text-ink-2 hover:bg-paper-2",
                )}
              >
                <span className="hidden sm:inline">SIGNAL ONLY</span>
                <span className="sm:hidden">SIG</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1040px] px-2.5 pb-20 pt-2.5 sm:px-4 md:pb-8"
      >
        {children}

        {/* Unattributed printer-margin footer */}
        <footer className="lore-block mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border border-rule bg-paper-0 px-2.5 py-1.5 font-mono text-[8.5px] text-ink-2">
          <span>
            WR: <DevontaDrift /> Smith
          </span>
          <span>busted: $10 (arrests: 0)</span>
          <span>punishment_queue: krishna</span>
          <span>faab_liquid: $100 (fndanks, jdewane04)</span>
        </footer>
      </main>

      <IconOnlyMobileDock pathname={pathname} />
    </div>
  );
}

/** Floating matte obsidian icon-only dock on mobile — STRICTLY ZERO TEXT LABELS. */
function IconOnlyMobileDock({ pathname }: { pathname: string | null }) {
  return (
    <nav
      aria-label="Sections"
      className="fixed bottom-[max(0.5rem,env(safe-area-inset-bottom))] left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 border border-paper/25 bg-obsidian p-1 shadow-[0_6px_18px_rgba(0,0,0,0.22)] md:hidden"
    >
      {SECTIONS.map((section) => {
        const active = isActive(pathname, section.href);
        return (
          <Link
            key={section.href}
            href={section.href}
            aria-label={section.label}
            title={section.label}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative inline-flex h-9 w-10 items-center justify-center border transition-colors",
              active
                ? "border-paper bg-paper text-ink"
                : "border-transparent text-paper/80 hover:bg-white/10 hover:text-paper",
            )}
          >
            {active ? <ScaffoldingNodes /> : null}
            <DockGlyph href={section.href} />
          </Link>
        );
      })}
    </nav>
  );
}

function DockGlyph({ href }: { href: string }) {
  const shared = {
    width: 17,
    height: 17,
    viewBox: "0 0 18 18",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    "aria-hidden": true,
  } as const;

  switch (href) {
    case "/":
      // Trophy
      return (
        <svg {...shared}>
          <path d="M5 3h8v4a4 4 0 0 1-8 0V3z" />
          <path d="M5 4H3v2a2 2 0 0 0 2 2M13 4h2v2a2 2 0 0 1-2 2" />
          <line x1="9" y1="11" x2="9" y2="15" />
          <line x1="6" y1="15" x2="12" y2="15" />
        </svg>
      );
    case "/playoffs":
      // Bracket / Standings
      return (
        <svg {...shared}>
          <path d="M2 4h5v3H2M2 11h5v3H2M7 5.5h4v7H7M11 9h5" />
        </svg>
      );
    case "/weekly":
      // Score bars
      return (
        <svg {...shared}>
          <path d="M2.5 15V9.5M6.8 15V5M11.2 15V7.5M15.5 15V3" />
        </svg>
      );
    case "/survivor":
      // Knockout funnel
      return (
        <svg {...shared}>
          <path d="M2.5 4h13M4.5 7.5h9M6.5 11h5M8 14.5h2" />
        </svg>
      );
    case "/history":
      // Archive viewfinder
      return (
        <svg {...shared}>
          <path d="M3 6V3h3M15 6V3h-3M3 12v3h3M15 12v3h-3" />
          <circle cx="9" cy="9" r="2.4" />
        </svg>
      );
    default:
      // Newsletter edition
      return (
        <svg {...shared}>
          <rect x="3" y="2.5" width="12" height="13" />
          <path d="M5.5 6h7M5.5 9h5M5.5 12h7" />
        </svg>
      );
  }
}
