"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ScaffoldingNodes } from "@/components/common/lore-bits";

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
  const section = SECTIONS.find((item) => isActive(pathname, item.href));

  useEffect(() => {
    if (typeof window !== "undefined" && !window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [pathname]);

  return (
    <div className="shreve-stage min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:z-50 focus:bg-white focus:p-3"
      >
        Skip to content
      </a>
      <header className="brand-bar">
        <div className="mx-auto flex h-11 max-w-[1080px] items-center justify-between gap-3 px-3 sm:h-14 sm:px-5">
          <Link
            href="/"
            className="wordmark"
            aria-label="Shreve League — prizes"
          >
            <i aria-hidden="true" />
            Shreve
          </Link>
          <h1 className="meta font-bold text-paper md:sr-only">
            {section?.label}
          </h1>
          <nav
            aria-label="Sections"
            className="hidden items-stretch gap-1 md:flex"
          >
            {SECTIONS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={section === item ? "page" : undefined}
                className={cn(
                  "meta px-3 py-2.5 font-bold",
                  section !== item && "hover:text-white",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1080px] px-3 pt-3 sm:px-5 sm:pt-4"
      >
        {children}
      </main>
      <IconOnlyMobileDock pathname={pathname} />
    </div>
  );
}

function IconOnlyMobileDock({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Sections" className="mobile-dock md:hidden">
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
              "relative inline-flex h-11 flex-1 items-center justify-center border transition-colors",
              active
                ? "border-butter bg-butter text-ink"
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
    width: 21,
    height: 21,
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
