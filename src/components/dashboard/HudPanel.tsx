import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface HudPanelProps {
  title: string;
  kicker?: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function HudPanel({ title, kicker, action, className, children }: HudPanelProps) {
  return (
    <section className={cn("hud-panel flex flex-col p-5 sm:p-6", className)} aria-label={title}>
      <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          {kicker && <div className="hud-label mb-1 flex flex-wrap items-center gap-2">{kicker}</div>}
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

type ChipTone = "primary" | "solar" | "grid" | "brand" | "wait" | "muted";

const CHIP_TONES: Record<ChipTone, string> = {
  primary: "border-primary/40 bg-primary/10 text-primary",
  solar: "border-solar/40 bg-solar/10 text-solar",
  grid: "border-grid/40 bg-grid/10 text-grid",
  brand: "border-brand/40 bg-brand/10 text-brand",
  wait: "border-destructive/50 bg-destructive/10 text-destructive",
  muted: "border-border bg-muted text-muted-foreground",
};
const CHIP_DOTS: Record<ChipTone, string> = {
  primary: "bg-primary",
  solar: "bg-solar",
  grid: "bg-grid",
  brand: "bg-brand",
  wait: "bg-destructive",
  muted: "bg-muted-foreground",
};

export function StatusChip({
  tone = "primary",
  pulse = false,
  children,
}: {
  tone?: ChipTone;
  pulse?: boolean;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-display text-[0.7rem] font-semibold uppercase tracking-[0.14em]",
        CHIP_TONES[tone],
      )}
    >
      <span className={cn("size-1.5 rounded-full", CHIP_DOTS[tone], pulse && "animate-pulse-soft")} />
      {children}
    </span>
  );
}

/** Where a number comes from: the original calculation, a user estimate, user records, or simulation. */
export type DataKind = "calculated" | "estimate" | "recorded" | "simulated";

const DATA_TAG: Record<DataKind, { label: string; className: string }> = {
  calculated: { label: "Calculated", className: "border-primary/40 text-primary" },
  estimate: { label: "Estimate", className: "border-brand/50 text-brand" },
  recorded: { label: "Recorded", className: "border-solar/40 text-solar" },
  simulated: { label: "Simulated", className: "border-border text-muted-foreground" },
};

export function DataTag({ kind, className }: { kind: DataKind; className?: string }) {
  const t = DATA_TAG[kind];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border px-1.5 py-px font-display text-[0.6rem] font-semibold uppercase leading-4 tracking-[0.14em]",
        t.className,
        className,
      )}
    >
      {t.label}
    </span>
  );
}

export const RECOMMENDATION_TONE = {
  BEST: "solar",
  GOOD: "grid",
  WAIT: "wait",
} as const satisfies Record<string, ChipTone>;
