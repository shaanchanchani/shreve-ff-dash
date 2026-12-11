"use client";

import { cn } from "@/lib/utils";

export function ScaffoldingNodes({ className }: { className?: string }) {
  return (
    <>
      <span
        aria-hidden="true"
        className={cn("sel-node sel-nw scaffold-el", className)}
      />
      <span
        aria-hidden="true"
        className={cn("sel-node sel-se scaffold-el", className)}
      />
    </>
  );
}

/** 1-bit Miller Lite can sprite (kept strictly to 1–2 asymmetric spots). */
export function MillerCanSprite({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "lore-inline inline-flex shrink-0 items-center gap-1 align-middle",
        className,
      )}
      title="Does sleeper have the little miller lite animation saying good luck next time when I lose though?"
    >
      <svg
        width="10"
        height="14"
        viewBox="0 0 12 16"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <rect x="2" y="0" width="8" height="2" fill="#87847a" />
        <rect
          x="1"
          y="2"
          width="10"
          height="12"
          fill="#faf9f5"
          stroke="#0d0d0f"
          strokeWidth="1"
        />
        <rect x="2" y="4" width="8" height="3" fill="#1d4ed8" />
        <rect x="3" y="7" width="6" height="3" fill="#b45309" />
        <rect x="2" y="10" width="8" height="3" fill="#1e3a8a" />
        <rect x="2" y="14" width="8" height="2" fill="#87847a" />
      </svg>
      <span className="num text-[8px] text-ink-2">good luck</span>
    </span>
  );
}
