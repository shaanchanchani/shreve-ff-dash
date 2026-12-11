"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ConvexProvider, ConvexReactClient } from "convex/react";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
const convexClient = convexUrl ? new ConvexReactClient(convexUrl) : null;

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  const path = usePathname();
  if (!convexClient) {
    // A static edition can stand alone. Never mount subscription hooks without a provider.
    if (path === "/newsletter") return children;
    return (
      <main className="mx-auto max-w-lg p-6 text-paper">
        <h1 className="display mb-4 text-xl">Shreve</h1>
        <p>This copy isn’t connected to league data.</p>
        <a
          href={`https://www.shreveff.xyz${path ?? "/"}`}
          className="mt-4 inline-flex bg-butter px-4 py-3 font-bold text-ink"
        >
          Open the live dashboard ↗
        </a>
      </main>
    );
  }

  return <ConvexProvider client={convexClient}>{children}</ConvexProvider>;
}
