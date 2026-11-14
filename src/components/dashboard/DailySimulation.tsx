import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CloudRain } from "lucide-react";
import type { ReactNode } from "react";

import { fmtCents, fmtEuroCents, fmtHour, fmtKW } from "@/lib/format";
import type { SimulationHour } from "@/lib/charging";
import type { Optimizer } from "@/hooks/use-optimizer";

import { DataTag, HudPanel } from "./HudPanel";

export function DailySimulation({ opt }: { opt: Optimizer }) {
  const { simulation, inputs, update, decision, best } = opt;

  return (
    <HudPanel
      kicker={
        <>
          Daily simulation <DataTag kind="calculated" />
        </>
      }
      title="Price vs. grid usage"
      className="h-full"
      action={
        <div className="text-right">
          <p className="hud-label">{fmtHour(inputs.hour)}</p>
          <p className="readout text-lg text-foreground">{fmtCents(decision.realPrice)}</p>
        </div>
      }
    >
      <div className="h-60 w-full text-foreground">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={simulation}
            margin={{ top: 8, right: 0, left: 0, bottom: 0 }}
            onClick={(e) => {
              const h = Number(e?.activeLabel);
              if (Number.isInteger(h)) update({ hour: h });
            }}
          >
            <CartesianGrid vertical={false} className="stroke-border" strokeDasharray="2 6" />
            <XAxis
              dataKey="hour"
              tickLine={false}
              axisLine={false}
              interval={1}
              tick={{ fontSize: 10, className: "fill-muted-foreground readout" }}
              tickFormatter={(h: number) => String(h).padStart(2, "0")}
            />
            <YAxis
              yAxisId="price"
              tickLine={false}
              axisLine={false}
              width={40}
              tick={{ fontSize: 10, className: "fill-muted-foreground readout" }}
              tickFormatter={(v: number) => v.toFixed(1)}
            />
            <YAxis
              yAxisId="grid"
              orientation="right"
              tickLine={false}
              axisLine={false}
              width={36}
              tick={{ fontSize: 10, className: "fill-muted-foreground readout" }}
              tickFormatter={(v: number) => v.toFixed(1)}
              domain={[0, (max: number) => Math.max(1, Math.ceil(max * 1.2))]}
            />
            <Tooltip cursor={{ className: "fill-muted/50" }} content={<SimTooltip />} />
            <Bar yAxisId="price" dataKey="price" radius={[3, 3, 0, 0]} className="cursor-pointer">
              {simulation.map((d) => (
                <Cell
                  key={d.hour}
                  className={
                    d.hour === inputs.hour
                      ? "fill-vehicle"
                      : d.tariff === "Night distribution"
                        ? "fill-tier-low/35"
                        : "fill-tier-mid/60"
                  }
                />
              ))}
            </Bar>
            <Line
              yAxisId="grid"
              dataKey="grid"
              type="stepAfter"
              dot={false}
              strokeWidth={2}
              strokeDasharray="5 4"
              className="stroke-grid"
              stroke="currentColor"
              isAnimationActive={false}
            />
            <ReferenceLine yAxisId="price" x={inputs.hour} stroke="currentColor" strokeDasharray="3 3" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <Legend swatch="bg-vehicle" label="Selected hour" />
        <Legend swatch="bg-tier-low/35" label="All-in price · night distribution" />
        <Legend swatch="bg-tier-mid/60" label="All-in price · day distribution" />
        <Legend swatch="h-0.5 border-t-2 border-dashed border-grid bg-transparent" label="Grid usage (kW, right)" />
      </div>

      <dl className="mt-5 grid gap-3 sm:grid-cols-3">
        <Figure label="Selected tariff">{decision.tariff}</Figure>
        <Figure label="Cheapest distribution window">22:00–06:59</Figure>
        <Figure label="Lowest simulated cost">
          {fmtHour(best.hour)} · {fmtEuroCents(best.cost)}
        </Figure>
      </dl>

      <p className="mt-4 flex gap-2 rounded-md border border-grid/30 bg-grid/5 px-3 py-2 text-xs text-muted-foreground">
        <CloudRain className="mt-0.5 size-3.5 shrink-0 text-grid" />
        On rainy or low-solar days, night charging may be cheaper. However, always check the hourly
        spot price — daytime can sometimes be surprisingly cheap. This chart uses the same spot price
        and solar value for every hour; only distribution changes.
      </p>
    </HudPanel>
  );
}

function SimTooltip({ active, payload }: { active?: boolean; payload?: { payload: SimulationHour }[] }) {
  const d = active ? payload?.[0]?.payload : undefined;
  if (!d) return null;
  return (
    <div className="rounded-md border border-border bg-popover px-3 py-2 text-xs shadow-lg">
      <p className="readout text-foreground">
        {fmtHour(d.hour)} · {d.tariff}
      </p>
      <p className="readout text-muted-foreground">All-in {fmtCents(d.price)}</p>
      <p className="readout text-muted-foreground">Grid {fmtKW(d.grid)} kW</p>
      <p className="readout text-muted-foreground">Cost {fmtEuroCents(d.cost)}</p>
    </div>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`inline-block size-2.5 rounded-sm ${swatch}`} />
      {label}
    </span>
  );
}

function Figure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-md border border-border bg-muted/40 px-3 py-2.5">
      <dt className="hud-label">{label}</dt>
      <dd className="readout mt-1 text-sm text-foreground">{children}</dd>
    </div>
  );
}
