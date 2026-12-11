"use client";

import { useState } from "react";
import { DEVONTA_POOL } from "@/data/league-lore";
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

/** Fixed-width DeVonta/Davante spelling cycler (0px layout shift on click). */
export function DevontaDrift({ className }: { className?: string }) {
  const [index, setIndex] = useState(0);
  const word = DEVONTA_POOL[index];

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        setIndex((prev) => (prev + 1) % DEVONTA_POOL.length);
      }}
      title="Tap to cycle Joey’s internal DeVonta/Davante spelling pool"
      className={cn(
        "inline-block min-w-[7ch] cursor-pointer border-b border-dotted border-gold text-left font-medium hover:text-ink",
        className,
      )}
    >
      {word}
    </button>
  );
}

/** Interactive exposed SVG Bezier tangent handle hugging the top gutter seam. */
export function TopSeamBezier() {
  const [ctrl, setCtrl] = useState({ x: 612, y: 10 });
  const [dragging, setDragging] = useState(false);

  const updateFromPointer = (
    clientX: number,
    clientY: number,
    svg: SVGSVGElement,
  ) => {
    const rect = svg.getBoundingClientRect();
    const x = Math.max(
      430,
      Math.min(705, ((clientX - rect.left) / Math.max(1, rect.width)) * 728),
    );
    const y = Math.max(
      2,
      Math.min(26, ((clientY - rect.top) / Math.max(1, rect.height)) * 32),
    );
    setCtrl({ x: Math.round(x), y: Math.round(y) });
  };

  return (
    <div className="scaffold-el pointer-events-none relative h-0 w-full overflow-visible">
      <svg
        viewBox="0 0 728 32"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -top-3 right-0 z-20 h-7 w-full overflow-visible"
        onPointerMove={(event) => {
          if (!dragging) return;
          updateFromPointer(event.clientX, event.clientY, event.currentTarget);
        }}
        onPointerUp={() => setDragging(false)}
      >
        <line
          x1="538"
          y1="3"
          x2={ctrl.x}
          y2={ctrl.y}
          stroke="#0D99FF"
          strokeWidth="0.9"
          strokeDasharray="3 2"
          opacity="0.72"
        />
        <path
          d={`M 392,5 C 480,2 538,3 ${ctrl.x},${ctrl.y} C 662,${ctrl.y + 2} 702,4 725,10`}
          fill="none"
          stroke="#0D99FF"
          strokeWidth="1.15"
          opacity="0.85"
        />
        <rect
          x="389"
          y="2.5"
          width="5"
          height="5"
          fill="#faf9f5"
          stroke="#0D99FF"
          strokeWidth="1.2"
        />
        <rect
          x="722"
          y="7.5"
          width="5"
          height="5"
          fill="#faf9f5"
          stroke="#0D99FF"
          strokeWidth="1.2"
        />
        <circle
          cx={ctrl.x}
          cy={ctrl.y}
          r="4"
          fill="#0D99FF"
          stroke="#faf9f5"
          strokeWidth="1.2"
          className="pointer-events-auto cursor-grab active:cursor-grabbing"
          onPointerDown={(event) => {
            setDragging(true);
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (!dragging) return;
            const svg = event.currentTarget.ownerSVGElement;
            if (svg) updateFromPointer(event.clientX, event.clientY, svg);
          }}
          onPointerUp={() => setDragging(false)}
        />
        <text
          x={Math.max(460, ctrl.x - 52)}
          y={Math.max(7, Math.min(20, ctrl.y - 4))}
          fill="#0D99FF"
          fontFamily="var(--font-mono)"
          fontSize="7.5"
          className="hidden sm:block"
        >
          {`VEC(${ctrl.x},${ctrl.y})`}
        </text>
      </svg>
    </div>
  );
}
