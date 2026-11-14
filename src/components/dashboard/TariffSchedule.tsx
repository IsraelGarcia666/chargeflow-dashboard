import { Bar, BarChart, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { HOURLY_PRICES, tierFor } from "@/lib/energy-data";
import { fmtEuro, fmtHour, fmtHourRanges } from "@/lib/format";
import type { ChargingSim } from "@/hooks/use-charging-sim";

import { HudPanel } from "./HudPanel";

const TIER_FILL = {
  low: "fill-tier-low/35",
  mid: "fill-tier-mid/60",
  high: "fill-tier-high/70",
} as const;

export function TariffSchedule({ sim }: { sim: ChargingSim }) {
  const { state, derived } = sim;
  const currentHour = Math.floor(state.hour) % 24;
  const planned = new Set(derived.plan);
  const data = HOURLY_PRICES.map((price, hour) => ({ hour, price, planned: planned.has(hour) }));

  const plannedAvg =
    derived.plan.length > 0
      ? derived.plan.reduce((sum, h) => sum + (HOURLY_PRICES[h] ?? 0), 0) / derived.plan.length
      : derived.price;
  const projectedCost = derived.kWhToTarget * plannedAvg;
  const peakCost = derived.kWhToTarget * Math.max(...HOURLY_PRICES);

  return (
    <HudPanel
      kicker="Tariff · today"
      title="Charging schedule & costs"
      className="h-full"
      action={
        <div className="text-right">
          <p className="hud-label">Now</p>
          <p className="readout text-lg text-foreground">
            {fmtEuro(derived.price)}
            <span className="text-xs text-muted-foreground">/kWh</span>
          </p>
        </div>
      }
    >
      <div className="h-56 w-full flex-1 text-foreground lg:min-h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
            <XAxis
              dataKey="hour"
              tickLine={false}
              axisLine={false}
              interval={2}
              tick={{ fontSize: 10, className: "fill-muted-foreground readout" }}
              tickFormatter={(h: number) => String(h).padStart(2, "0")}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={36}
              tick={{ fontSize: 10, className: "fill-muted-foreground readout" }}
              tickFormatter={(v: number) => v.toFixed(2)}
            />
            <Tooltip cursor={{ className: "fill-muted/50" }} content={<PriceTooltip />} />
            <Bar dataKey="price" radius={[3, 3, 0, 0]}>
              {data.map((d) => (
                <Cell
                  key={d.hour}
                  className={d.planned ? "fill-vehicle" : TIER_FILL[tierFor(d.price)]}
                />
              ))}
            </Bar>
            <ReferenceLine x={currentHour} stroke="currentColor" strokeDasharray="3 3" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <Legend className="bg-vehicle" label="Planned charging" />
        <Legend className="bg-tier-low/35" label="Off-peak" />
        <Legend className="bg-tier-mid/60" label="Standard" />
        <Legend className="bg-tier-high/70" label="Peak" />
      </div>

      <dl className="mt-5 grid gap-3 sm:grid-cols-3">
        <Figure label="Planned window">
          {state.mode === "smart" ? fmtHourRanges(derived.plan) : "Off (not Smart)"}
        </Figure>
        <Figure label="Projected to target">{fmtEuro(projectedCost)}</Figure>
        <Figure label="Saved vs peak">{fmtEuro(Math.max(0, peakCost - projectedCost))}</Figure>
      </dl>
    </HudPanel>
  );
}

function PriceTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: { hour: number; price: number; planned: boolean } }[];
}) {
  const d = active ? payload?.[0]?.payload : undefined;
  if (!d) return null;
  return (
    <div className="rounded-md border border-border bg-popover px-3 py-2 text-xs shadow-lg">
      <p className="readout text-foreground">
        {fmtHour(d.hour)}–{fmtHour(d.hour + 1)}
      </p>
      <p className="readout text-muted-foreground">{fmtEuro(d.price)} / kWh</p>
      {d.planned && <p className="mt-1 text-primary">Planned charging</p>}
    </div>
  );
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`size-2.5 rounded-sm ${className}`} />
      {label}
    </span>
  );
}

function Figure({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-border bg-muted/40 px-3 py-2.5">
      <dt className="hud-label">{label}</dt>
      <dd className="readout mt-1 text-sm text-foreground">{children}</dd>
    </div>
  );
}
