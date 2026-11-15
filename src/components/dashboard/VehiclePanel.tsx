import { BatteryCharging, Clock, Coins, Gauge, Plug, Route as RouteIcon, Settings2, Sun, Zap } from "lucide-react";
import { useState, type ReactNode } from "react";

import evProfile from "@/assets/ev-profile.jpg";
import { Button } from "@/components/ui/button";
import { pyRound } from "@/lib/charging";
import { fmtCents, fmtDuration, fmtKW } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Optimizer } from "@/hooks/use-optimizer";

import { DataTag, RECOMMENDATION_TONE, StatusChip } from "./HudPanel";
import { RecommendationBox } from "./ResultsPanel";
import { VehicleDialog } from "./VehicleDialog";

const SEGMENTS = 20;

export function VehiclePanel({ opt }: { opt: Optimizer }) {
  const { decision, vehicle, estimate, setVehicle } = opt;
  const [open, setOpen] = useState(false);

  return (
    <section className="hud-panel overflow-hidden" aria-label="Vehicle and charging decision">
      <div className="flex flex-wrap items-start justify-between gap-3 p-5 pb-0 sm:p-6 sm:pb-0">
        <div>
          <p className="hud-label mb-1">Charging decision</p>
          <h2 className="text-lg font-semibold text-foreground">Should I charge now?</h2>
        </div>
        <StatusChip tone={RECOMMENDATION_TONE[decision.recommendation]}>
          {decision.recommendation}
        </StatusChip>
      </div>

      <div className="grid items-center gap-2 lg:grid-cols-[minmax(0,1fr)_240px]">
        <div className="relative">
          <img
            src={evProfile}
            alt="Electric car side profile illustration"
            width={1600}
            height={768}
            className="h-auto w-full object-cover"
          />
          <div className="scanlines pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-card to-transparent" />
        </div>

        <div className="px-5 sm:px-6 lg:pl-0">
          {vehicle && estimate ? (
            <>
              <p className="hud-label flex items-center gap-2">
                Battery <DataTag kind="estimate" />
              </p>
              <p className="readout text-6xl font-medium leading-none text-foreground sm:text-7xl">
                {Math.round(vehicle.currentPct)}
                <span className="text-3xl text-brand">%</span>
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                ≈ <span className="readout text-foreground">{Math.round(estimate.currentRangeKm)}</span> km
                · target <span className="readout text-foreground">{vehicle.targetPct}%</span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Entered by you, not read from the car.</p>
            </>
          ) : (
            <>
              <p className="hud-label flex items-center gap-2">
                Recommendation <DataTag kind="calculated" />
              </p>
              <p
                className={cn(
                  "font-display text-6xl font-bold leading-none tracking-[0.06em] sm:text-7xl",
                  decision.recommendation === "BEST" && "text-solar",
                  decision.recommendation === "GOOD" && "text-grid",
                  decision.recommendation === "WAIT" && "text-destructive",
                )}
              >
                {decision.recommendation}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{decision.explanation.replace(/^\w+ — /, "")}</p>
            </>
          )}
          <Button variant="cockpit" size="sm" className="mt-4" onClick={() => setOpen(true)}>
            <Settings2 />
            {vehicle ? "Edit vehicle" : "Add vehicle estimate"}
          </Button>
        </div>
      </div>

      {vehicle && estimate && (
        <>
          <div className="px-5 sm:px-6">
            <BatteryBar current={vehicle.currentPct} target={vehicle.targetPct} />
            <RecommendationBox opt={opt} className="mt-4 text-sm" />
          </div>
          <div className="mt-6 flex items-center gap-2 px-5 pb-2 sm:px-6">
            <span className="hud-label">Vehicle estimate</span>
            <DataTag kind="estimate" />
          </div>
          <dl className="grid grid-cols-2 gap-px border-t border-border bg-border md:grid-cols-4">
            <Stat icon={<BatteryCharging />} label="Energy needed">
              {estimate.wallKWh.toFixed(1)}
              <Unit>kWh from wall · {estimate.batteryKWh.toFixed(1)} to battery</Unit>
            </Stat>
            <Stat icon={<Clock />} label="Charging time">
              {fmtDuration(estimate.hours)}
              <Unit>at {fmtKW(vehicle.chargePowerKW)} kW</Unit>
            </Stat>
            <Stat icon={<RouteIcon />} label="Added range">
              +{Math.round(estimate.addedRangeKm)}
              <Unit>km</Unit>
            </Stat>
            <Stat icon={<Plug />} label="Charging losses">
              {vehicle.lossPct}
              <Unit>%</Unit>
            </Stat>
          </dl>
        </>
      )}

      <div className="flex items-center gap-2 px-5 pb-2 pt-6 sm:px-6">
        <span className="hud-label">This hour</span>
        <DataTag kind="calculated" />
      </div>
      <dl className="grid grid-cols-2 gap-px border-t border-border bg-border md:grid-cols-4">
        <Stat icon={<Gauge />} label="All-in price">
          {fmtCents(decision.realPrice)}
        </Stat>
        <Stat icon={<Zap />} label="Grid usage">
          {fmtKW(decision.grid)}
          <Unit>kW</Unit>
        </Stat>
        <Stat icon={<Coins />} label="Cost now / hour">
          {decision.cost.toFixed(2)} €<Unit>{pyRound(decision.cost * 100)} cents</Unit>
        </Stat>
        <Stat icon={<Sun />} label="Saved vs night">
          {decision.savings.toFixed(2)} €<Unit>{decision.savingsCents} cents</Unit>
        </Stat>
      </dl>

      <VehicleDialog
        open={open}
        onOpenChange={setOpen}
        initial={vehicle}
        onSave={setVehicle}
        onRemove={() => setVehicle(null)}
      />
    </section>
  );
}

function BatteryBar({ current, target }: { current: number; target: number }) {
  const filled = Math.round((current / 100) * SEGMENTS);
  const targetSeg = Math.round((target / 100) * SEGMENTS);
  return (
    <div
      className="flex gap-1"
      role="meter"
      aria-label="Estimated battery level"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(current)}
    >
      {Array.from({ length: SEGMENTS }, (_, i) => (
        <span
          key={i}
          className={cn(
            "h-3 flex-1 rounded-sm",
            i < filled ? "bg-gradient-vehicle" : i < targetSeg ? "bg-brand/25" : "bg-muted",
            i === targetSeg - 1 && "ring-1 ring-brand/80",
          )}
        />
      ))}
    </div>
  );
}

function Stat({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="bg-card px-5 py-4 sm:px-6">
      <dt className="hud-label flex items-center gap-2 [&_svg]:size-3.5 [&_svg]:text-primary">
        {icon}
        {label}
      </dt>
      <dd className="readout mt-1.5 text-base text-foreground sm:text-lg">{children}</dd>
    </div>
  );
}

function Unit({ children }: { children: ReactNode }) {
  return <span className="ml-1 text-xs text-muted-foreground">{children}</span>;
}
