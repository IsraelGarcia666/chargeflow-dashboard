import { Car, Home, Sun, UtilityPole } from "lucide-react";
import type { ReactNode } from "react";

import { fmtKW } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ChargingSim } from "@/hooks/use-charging-sim";

import { HudPanel } from "./HudPanel";

const MIN_FLOW = 0.05;

// Node positions in a 400 x 320 viewBox; hub sits in the middle.
const HUB = { x: 200, y: 160 };
const NODES = {
  solar: { x: 200, y: 42 },
  grid: { x: 52, y: 160 },
  home: { x: 348, y: 160 },
  car: { x: 200, y: 278 },
};

export function EnergyFlow({ sim }: { sim: ChargingSim }) {
  const { derived } = sim;
  const { split } = derived;
  const gridImport = split.gridToHome + split.gridToCar;
  const gridExport = split.solarToGrid;
  const gridNet = gridImport - gridExport;

  return (
    <HudPanel kicker="Live" title="Home energy flow" className="h-full">
      <div className="relative mx-auto aspect-[5/4] w-full max-w-md">
        <svg viewBox="0 0 400 320" className="absolute inset-0 size-full" aria-hidden="true">
          <circle cx={HUB.x} cy={HUB.y} r="54" className="fill-none stroke-border" strokeDasharray="2 6" />
          <FlowLine from={NODES.solar} kw={derived.solarKW} className="stroke-solar" />
          <FlowLine
            from={NODES.grid}
            kw={Math.abs(gridNet)}
            reverse={gridNet < 0}
            className="stroke-grid"
          />
          <FlowLine from={NODES.home} kw={derived.homeKW} reverse className="stroke-home" />
          <FlowLine from={NODES.car} kw={derived.chargeKW} reverse className="stroke-vehicle" />
          <circle cx={HUB.x} cy={HUB.y} r="6" className="fill-primary" />
        </svg>

        <Node pos={NODES.solar} icon={<Sun />} label="Solar" kw={derived.solarKW} tone="solar" />
        <Node
          pos={NODES.grid}
          icon={<UtilityPole />}
          label={gridNet < 0 ? "Export" : "Grid"}
          kw={Math.abs(gridNet)}
          tone="grid"
        />
        <Node pos={NODES.home} icon={<Home />} label="Home" kw={derived.homeKW} tone="home" />
        <Node pos={NODES.car} icon={<Car />} label="Car" kw={derived.chargeKW} tone="vehicle" />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <Breakdown label="Solar → car" value={split.solarToCar} />
        <Breakdown label="Grid → car" value={split.gridToCar} />
        <Breakdown label="Solar → home" value={split.solarToHome} />
        <Breakdown label="Solar → export" value={split.solarToGrid} />
      </dl>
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
  kw,
  tone,
}: {
  pos: { x: number; y: number };
  icon: ReactNode;
  label: string;
  kw: number;
  tone: keyof typeof TONE;
}) {
  const idle = kw <= MIN_FLOW;
  return (
    <div
      className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
      style={{ left: `${(pos.x / 400) * 100}%`, top: `${(pos.y / 320) * 100}%` }}
    >
      <div
        className={cn(
          "flex size-12 items-center justify-center rounded-full border-2 bg-card [&_svg]:size-5",
          TONE[tone],
          idle && "opacity-50",
        )}
      >
        {icon}
      </div>
      <div className="whitespace-nowrap rounded bg-background/80 px-1.5 text-center">
        <p className="hud-label text-[0.6rem]">{label}</p>
        <p className="readout text-xs text-foreground">{fmtKW(kw)} kW</p>
      </div>
    </div>
  );
}

function Breakdown({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-baseline justify-between rounded-md border border-border bg-muted/40 px-3 py-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="readout text-foreground">{fmtKW(value)}</dd>
    </div>
  );
}
