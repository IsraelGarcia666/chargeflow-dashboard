import { Info, Zap } from "lucide-react";

import { fmtHour } from "@/lib/format";
import type { Optimizer } from "@/hooks/use-optimizer";

import { DataTag, RECOMMENDATION_TONE, StatusChip } from "./HudPanel";

export function BrandWordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display font-bold tracking-[0.16em] ${className}`}>
      <span className="text-gradient-volt">VOLT</span>
      <span className="text-brand">REAL</span>
    </span>
  );
}

export function DashboardHeader({ opt }: { opt: Optimizer }) {
  const { inputs, decision, playing } = opt;
  return (
    <header className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex shrink-0 items-center gap-3 rounded-md bg-slate-950/90 px-4 py-3">
          <div className="glow relative flex size-11 items-center justify-center rounded-md border border-primary/50 bg-primary/10 text-primary">
            <Zap className="size-5" />
            <span
              className="absolute -bottom-px -right-px size-2.5 rounded-sm bg-brand"
              aria-hidden
            />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl">
              <BrandWordmark />
            </h1>
            <p className="hud-label">Smart EV &amp; Home Energy</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <StatusChip tone={RECOMMENDATION_TONE[decision.recommendation]}>
            {decision.recommendation} at {fmtHour(inputs.hour)}
          </StatusChip>
          <StatusChip tone="muted" pulse={playing}>
            {playing ? "Autoplay" : decision.tariff}
          </StatusChip>
        </div>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3 text-xs text-muted-foreground lg:flex-row lg:items-center lg:justify-between">
        <p className="flex items-start gap-2 rounded-md border border-border bg-slate-950/90 px-4 py-2.5">
          <Info className="mt-px size-3.5 shrink-0 text-primary" />
          <span>
            <span className="text-foreground">Decision-support simulator.</span> Not connected to a
            charger or a car. Results come from the numbers you enter.
          </span>
        </p>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border border-border bg-slate-950/90 px-4 py-2.5">
          <span className="inline-flex items-center gap-1.5">
            <DataTag kind="calculated" /> your inputs
          </span>
          <span className="inline-flex items-center gap-1.5">
            <DataTag kind="estimate" /> approximation
          </span>
          <span className="inline-flex items-center gap-1.5">
            <DataTag kind="recorded" /> entered history
          </span>
        </p>
      </div>
    </header>
  );
}
