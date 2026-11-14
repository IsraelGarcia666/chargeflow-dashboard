import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface HudPanelProps {
  title: string;
  kicker?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function HudPanel({ title, kicker, action, className, children }: HudPanelProps) {
  return (
    <section className={cn("hud-panel flex flex-col p-5 sm:p-6", className)} aria-label={title}>
      <header className="mb-5 flex items-start justify-between gap-4">
        <div>
          {kicker && <p className="hud-label mb-1">{kicker}</p>}
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

export function StatusChip({
  tone = "primary",
  pulse = false,
  children,
}: {
  tone?: "primary" | "solar" | "grid" | "muted";
  pulse?: boolean;
  children: ReactNode;
}) {
  const tones = {
    primary: "border-primary/40 bg-primary/10 text-primary",
    solar: "border-solar/40 bg-solar/10 text-solar",
    grid: "border-grid/40 bg-grid/10 text-grid",
    muted: "border-border bg-muted text-muted-foreground",
  } as const;
  const dots = {
    primary: "bg-primary",
    solar: "bg-solar",
    grid: "bg-grid",
    muted: "bg-muted-foreground",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-display text-[0.7rem] font-semibold uppercase tracking-[0.14em]",
        tones[tone],
      )}
    >
      <span className={cn("size-1.5 rounded-full", dots[tone], pulse && "animate-pulse-soft")} />
      {children}
    </span>
  );
}
