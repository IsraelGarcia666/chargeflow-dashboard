import { Car, Home, Sun, UtilityPole } from "lucide-react";
import type { ReactNode } from "react";

import { fmtHour, fmtKW } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Optimizer } from "@/hooks/use-optimizer";

import { DataTag, HudPanel } from "./HudPanel";

const MIN_FLOW = 0.005;

// Node positions in a 400 x 320 viewBox; hub sits in the middle.
const HUB = { x: 200, y: 160 };
const NODES = {
  solar: { x: 200, y: 42 },
  grid: { x: 52, y: 160 },
  home: { x: 348, y: 160 },
  car: { x: 200, y: 278 },
};

export function EnergyFlow({ opt }: { opt: Optimizer }) {
  const { inputs, flow } = opt;

  return (
    <HudPanel
      kicker={
        <>
          {fmtHour(inputs.hour)} <DataTag kind="calculated" />
        </>
      }
      title="Energy flow"
      className="h-full"
    >
      <div className="relative mx-auto aspect-[5/4] w-full max-w-md">
        <svg viewBox="0 0 400 320" className="absolute inset-0 size-full" aria-hidden="true">
          <circle cx={HUB.x} cy={HUB.y} r="54" className="fill-none stroke-border" strokeDasharray="2 6" />
          <FlowLine from={NODES.solar} kw={flow.solarToCar} className="stroke-solar" />
          <FlowLine from={NODES.grid} kw={flow.gridToCar} className="stroke-grid" />
          <path
            d={`M ${NODES.home.x} ${NODES.home.y} L ${HUB.x} ${HUB.y}`}
            className="stroke-border"
            strokeWidth="2"
            strokeDasharray="3 6"
            fill="none"
          />
          <FlowLine from={NODES.car} kw={inputs.demand} reverse className="stroke-vehicle" />
          <circle cx={HUB.x} cy={HUB.y} r="6" className="fill-primary" />
        </svg>

        <Node pos={NODES.solar} icon={<Sun />} label="Solar" value={`${fmtKW(inputs.solar)} kW`} tone="solar" idle={inputs.solar <= MIN_FLOW} />
        <Node pos={NODES.grid} icon={<UtilityPole />} label="Grid" value={`${fmtKW(flow.gridToCar)} kW`} tone="grid" idle={flow.gridToCar <= MIN_FLOW} />
        <Node pos={NODES.home} icon={<Home />} label="Home" value="Not modelled" tone="home" disabled />
        <Node pos={NODES.car} icon={<Car />} label="EV demand" value={`${fmtKW(inputs.demand)} kW`} tone="vehicle" idle={inputs.demand <= MIN_FLOW} />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <Breakdown label="Solar → car" value={`${fmtKW(flow.solarToCar)} kW`} />
        <Breakdown label="Grid → car" value={`${fmtKW(flow.gridToCar)} kW`} />
        <Breakdown label="Solar left over" value={`${fmtKW(flow.unusedSolar)} kW`} muted />
        <Breakdown label="Home use" value="Not modelled" muted />
      </dl>
      <p className="mt-3 text-xs text-muted-foreground">
        Solar covers the car first and the grid supplies the rest. Household use and leftover solar
        aren't part of the calculation.
      </p>
    </HudPanel>
  );
}

function FlowLine({
  from,
  kw,
  reverse = false,
  className,
}: {
  from: { x: number; y: number };
  kw: number;
  reverse?: boolean;
  className: string;
}) {
  const active = kw > MIN_FLOW;
  const d = `M ${from.x} ${from.y} L ${HUB.x} ${HUB.y}`;
  return (
    <g>
      <path d={d} className="stroke-border" strokeWidth="2" fill="none" />
      {active && (
        <path
          d={d}
          className={cn("flow-line", className)}
          strokeWidth={Math.min(5, 2 + kw / 3)}
          fill="none"
          style={reverse ? { animationDirection: "reverse" } : undefined}
        />
      )}
    </g>
  );
}

const TONE = {
  solar: "border-solar/50 text-solar",
  grid: "border-grid/50 text-grid",
  home: "border-home/50 text-home",
  vehicle: "border-vehicle/50 text-vehicle",
} as const;

function Node({
  pos,
  icon,
  label,
  value,
  tone,
  idle = false,
  disabled = false,
}: {
  pos: { x: number; y: number };
  icon: ReactNode;
  label: string;
  value: string;
  tone: keyof typeof TONE;
  idle?: boolean;
  disabled?: boolean;
}) {
  return (
    <div
      className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
      style={{ left: `${(pos.x / 400) * 100}%`, top: `${(pos.y / 320) * 100}%` }}
    >
      <div
        className={cn(
          "flex size-12 items-center justify-center rounded-full border-2 bg-card [&_svg]:size-5",
          disabled ? "border-dashed border-border text-muted-foreground" : TONE[tone],
          (idle || disabled) && "opacity-50",
        )}
      >
        {icon}
      </div>
      <div className={cn("whitespace-nowrap rounded bg-background/80 px-1.5 text-center", disabled && "opacity-60")}>
        <p className="hud-label text-[0.6rem]">{label}</p>
        <p className={cn("readout text-xs", disabled ? "text-muted-foreground" : "text-foreground")}>{value}</p>
      </div>
    </div>
  );
}

function Breakdown({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-2 rounded-md border border-border bg-muted/40 px-3 py-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("readout", muted ? "text-muted-foreground" : "text-foreground")}>{value}</dd>
    </div>
  );
}
