/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { playerMonogram, resolvePlayerHeadshot } from "@/lib/player-headshots";
import { cn } from "@/lib/utils";

const SIZE = {
  xs: 20,
  sm: 24,
  md: 30,
  lg: 44,
} as const;

type MarkSize = keyof typeof SIZE;

/**
 * Fixed-dimension circular mark for a team/entry with zero-CLS fallback.
 */
export function EntryMark({
  logoURL,
  label,
  size = "sm",
  className,
}: {
  logoURL?: string;
  label: string;
  size?: MarkSize;
  className?: string;
}) {
  const [failedURL, setFailedURL] = useState<string | null>(null);
  const failed = Boolean(logoURL) && failedURL === logoURL;
  const px = SIZE[size];
  const shared = cn(
    "shrink-0 rounded-full border border-rule bg-paper-2 object-cover",
    className,
  );

  if (logoURL && !failed) {
    return (
      <img
        src={logoURL}
        alt=""
        width={px}
        height={px}
        decoding="async"
        referrerPolicy="no-referrer"
        style={{ width: px, height: px }}
        className={shared}
        onError={() => setFailedURL(logoURL ?? null)}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      style={{ width: px, height: px }}
      className={cn(
        "num grid shrink-0 place-items-center rounded-full border border-ink bg-obsidian text-[10px] font-bold text-paper",
        className,
      )}
    >
      {label.replace(/[^A-Za-z0-9]/g, "").slice(0, 1).toUpperCase() || "?"}
    </span>
  );
}

/**
 * Circular NFL player headshot / team D/ST crest with fixed dimensions (zero CLS).
 */
export function PlayerMark({
  playerId,
  name,
  position,
  team,
  headshotURL,
  size = 34,
  className,
}: {
  playerId?: string | number;
  name?: string;
  position?: string;
  team?: string;
  headshotURL?: string;
  size?: number;
  className?: string;
}) {
  const [failedURL, setFailedURL] = useState<string | null>(null);
  const url = resolvePlayerHeadshot({
    playerId,
    name,
    position,
    team,
    headshot: headshotURL,
  });

  if (!url || failedURL === url) {
    const fallback = playerMonogram(name);
    return (
      <span
        aria-hidden="true"
        style={{ width: size, height: size }}
        className={cn(
          "num grid shrink-0 place-items-center rounded-full border border-ink bg-obsidian text-[9px] font-bold text-paper",
          className,
        )}
      >
        {fallback}
      </span>
    );
  }

  return (
    <img
      src={url}
      alt=""
      width={size}
      height={size}
      decoding="async"
      referrerPolicy="no-referrer"
      style={{ width: size, height: size }}
      className={cn(
        "shrink-0 rounded-full border border-ink bg-paper-2 object-cover object-top",
        className,
      )}
      onError={() => setFailedURL(url)}
    />
  );
}
