import { BatteryCharging, Clock, Coins, Gauge } from "lucide-react";
import type { ReactNode } from "react";

import evProfile from "@/assets/ev-profile.jpg";
import { fmtDuration, fmtEuro, fmtHour, fmtKW } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ChargingSim } from "@/hooks/use-charging-sim";

import { StatusChip } from "./HudPanel";

const SEGMENTS = 20;

function chargeStatus({ state, derived }: ChargingSim) {
  if (!state.active) return { label: "Paused", tone: "muted" as const, pulse: false };
  if (state.socPct >= state.targetPct - 0.01)
    return { label: "Target reached", tone: "solar" as const, pulse: false };
  if (derived.chargeKW > 0) return { label: "Charging", tone: "primary" as const, pulse: true };
  if (state.mode === "solar")
    return { label: "Waiting for solar", tone: "muted" as const, pulse: true };
  const next = derived.plan[0];
  return {
    label: next !== undefined ? `Scheduled · ${fmtHour(next)}` : "Waiting",
    tone: "grid" as const,
    pulse: false,
  };
}

export function VehiclePanel({ sim }: { sim: ChargingSim }) {
  const { state, derived } = sim;
  const status = chargeStatus(sim);
  const filled = Math.round((state.socPct / 100) * SEGMENTS);
  const targetSeg = Math.round((state.targetPct / 100) * SEGMENTS);
  const solarShare =
    state.sessionKWh > 0.01 ? Math.round((state.sessionSolarKWh / state.sessionKWh) * 100) : 0;

  return (
    <section className="hud-panel overflow-hidden" aria-label="Vehicle">
      <div className="flex items-start justify-between gap-4 p-5 pb-0 sm:p-6 sm:pb-0">
        <div>
          <p className="hud-label mb-1">Vehicle · Arc GT</p>
          <h2 className="text-lg font-semibold text-foreground">Charging session</h2>
        </div>
        <StatusChip tone={status.tone} pulse={status.pulse}>
          {status.label}
        </StatusChip>
      </div>

      <div className="grid items-center gap-2 lg:grid-cols-[minmax(0,1fr)_220px]">
        <div className="relative">
          <img
            src={evProfile}
            alt="Arc GT electric car side profile"
            width={1600}
            height={768}
            className="h-auto w-full object-cover"
          />
          <div className="scanlines pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-card to-transparent" />
        </div>

        <div className="px-5 sm:px-6 lg:pl-0">
          <p className="hud-label">State of charge</p>
          <p className="readout text-6xl font-medium leading-none text-foreground sm:text-7xl">
            {Math.floor(state.socPct)}
            <span className="text-3xl text-primary">%</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            <span className="readout text-foreground">{Math.round(derived.rangeKm)}</span> km range
            · target <span className="readout text-foreground">{state.targetPct}%</span>
          </p>
        </div>
      </div>

      <div className="px-5 sm:px-6">
        <div
          className="flex gap-1"
          role="meter"
          aria-label="Battery level"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(state.socPct)}
        >
          {Array.from({ length: SEGMENTS }, (_, i) => (
            <span
              key={i}
              className={cn(
                "h-3 flex-1 rounded-sm",
                i < filled ? "bg-gradient-vehicle" : "bg-muted",
                i < filled && i === filled - 1 && derived.chargeKW > 0 && "animate-pulse-soft",
                i === targetSeg - 1 && "ring-1 ring-foreground/60",
              )}
            />
          ))}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-px border-t border-border bg-border mt-6 md:grid-cols-4">
        <Stat icon={<Gauge />} label="Charge power">
          {fmtKW(derived.chargeKW)}
          <Unit>/ {fmtKW(derived.maxKW)} kW</Unit>
        </Stat>
        <Stat icon={<Clock />} label="Time to target">
          {fmtDuration(derived.hoursToTarget)}
        </Stat>
        <Stat icon={<BatteryCharging />} label="Added">
          {state.sessionKWh.toFixed(1)}
          <Unit>kWh · {solarShare}% solar</Unit>
        </Stat>
        <Stat icon={<Coins />} label="Session cost">
          {fmtEuro(state.sessionCost)}
        </Stat>
      </dl>
    </section>
  );
}

function Stat({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="bg-card px-5 py-4 sm:px-6">
      <dt className="hud-label flex items-center gap-2 [&_svg]:size-3.5 [&_svg]:text-primary">
        {icon}
        {label}
      </dt>
      <dd className="readout mt-1.5 text-xl text-foreground">{children}</dd>
    </div>
  );
}

function Unit({ children }: { children: ReactNode }) {
  return <span className="ml-1 text-xs text-muted-foreground">{children}</span>;
}
