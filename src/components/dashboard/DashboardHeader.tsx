import { Zap } from "lucide-react";

import { fmtClock, fmtKW } from "@/lib/format";
import type { ChargingSim } from "@/hooks/use-charging-sim";

import { StatusChip } from "./HudPanel";

export function DashboardHeader({ sim }: { sim: ChargingSim }) {
  const { state, derived } = sim;
  const exporting = derived.split.solarToGrid > 0.05;
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex shrink-0 items-center gap-3">
        <div className="glow flex size-11 items-center justify-center rounded-md border border-primary/50 bg-primary/10 text-primary">
          <Zap className="size-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-[0.2em] text-foreground sm:text-2xl">VOLTARC</h1>
          <p className="hud-label">Home energy cockpit</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        <StatusChip tone={derived.solarKW > 0.05 ? "solar" : "muted"}>
          Solar {fmtKW(derived.solarKW)} kW
        </StatusChip>
        <StatusChip tone="grid">{exporting ? "Exporting to grid" : "Grid connected"}</StatusChip>
        <div className="flex items-baseline gap-2 rounded-md border border-border bg-muted/60 px-3 py-1.5">
          <span className="hud-label">Sim time</span>
          <span className="readout text-sm text-foreground">{fmtClock(state.hour)}</span>
        </div>
      </div>
    </header>
  );
}
