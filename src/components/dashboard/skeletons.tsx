import { cn } from "@/lib/utils";

/**
 * Compact headerless placeholders aligned to the rewritten grid so arrival
 * from Convex snapshots introduces zero layout shift.
 */
export function ModuleSkeleton({
  title,
  rows = 5,
  className,
}: {
  title: string;
  rows?: number;
  className?: string;
}) {
  return (
    <section className={cn("module flex flex-col", className)}>
      <header className="flex items-center justify-between border-b border-ink px-2.5 py-1.5">
        <span className="meta font-bold text-ink">{title}</span>
        <span className="meta text-ink-3">SYNCING</span>
      </header>
      <div className="animate-pulse divide-y divide-rule-2" aria-hidden="true">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex items-center gap-2.5 px-2.5 py-2">
            <div className="h-5 w-5 shrink-0 rounded-full bg-paper-3" />
            <div className="h-3 flex-1 bg-paper-2" />
            <div className="h-3 w-10 shrink-0 bg-paper-3" />
          </div>
        ))}
      </div>
      <span className="sr-only" role="status">
        Loading {title}
      </span>
    </section>
  );
}

export function MastheadSkeleton() {
  return (
    <div className="mb-2 h-0 overflow-hidden" aria-hidden="true" />
  );
}
