import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ModuleProps {
  title: string;
  qualifier?: string;
  status?: ReactNode;
  featured?: boolean;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
  note?: ReactNode;
}

export function Module({
  title,
  qualifier,
  status,
  featured = false,
  className,
  bodyClassName,
  children,
  note,
}: ModuleProps) {
  return (
    <section
      className={cn(
        "module relative flex min-w-0 flex-col",
        featured && "module-featured",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-2 border-b border-ink px-2.5 py-1.5">
        <div className="flex min-w-0 items-baseline gap-2">
          <h2 className="meta truncate font-bold text-ink">{title}</h2>
          {qualifier ? (
            <span className="meta hidden shrink-0 text-ink-3 sm:inline">
              {qualifier}
            </span>
          ) : null}
        </div>
        {status ? <div className="shrink-0">{status}</div> : null}
      </header>

      <div className={cn("min-w-0 flex-1", bodyClassName)}>{children}</div>

      {note ? (
        <p className="border-t border-rule px-2.5 py-1.5 text-[11px] leading-snug text-ink-2">
          {note}
        </p>
      ) : null}
    </section>
  );
}
