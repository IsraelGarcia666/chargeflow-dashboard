import { MONTH_SUMMARY, SESSION_HISTORY } from "@/lib/energy-data";
import { fmtDuration, fmtEuro } from "@/lib/format";
import { cn } from "@/lib/utils";

import { HudPanel } from "./HudPanel";

const MODE_TONE = {
  Solar: "text-solar",
  Smart: "text-primary",
  Boost: "text-grid",
} as const;

export function SessionHistory() {
  return (
    <HudPanel kicker="Log" title="Recent sessions" className="h-full">
      <div className="-mx-5 overflow-x-auto sm:-mx-6">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              {["Date", "Start", "Duration", "Mode", "Energy", "Solar", "Cost"].map((h, i) => (
                <th
                  key={h}
                  className={cn(
                    "hud-label px-3 pb-3 font-semibold first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6",
                    i >= 4 && "text-right",
                  )}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SESSION_HISTORY.map((s) => (
              <tr key={s.id} className="border-b border-border/60 last:border-0 hover:bg-muted/40">
                <td className="px-3 py-3 pl-5 text-foreground sm:pl-6">{s.date}</td>
                <td className="readout px-3 py-3 text-muted-foreground">{s.start}</td>
                <td className="readout px-3 py-3 text-muted-foreground">
                  {fmtDuration(s.durationMin / 60)}
                </td>
                <td
                  className={cn(
                    "px-3 py-3 font-display text-xs font-semibold uppercase tracking-[0.12em]",
                    MODE_TONE[s.mode],
                  )}
                >
                  {s.mode}
                </td>
                <td className="readout px-3 py-3 text-right text-foreground">{s.kWh.toFixed(1)} kWh</td>
                <td className="readout px-3 py-3 text-right text-solar">{s.solarPct}%</td>
                <td className="readout px-3 py-3 pr-5 text-right text-foreground sm:pr-6">
                  {fmtEuro(s.cost)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </HudPanel>
  );
}

export function MonthSummary() {
  const avg = MONTH_SUMMARY.cost / MONTH_SUMMARY.kWh;
  return (
    <HudPanel kicker="November" title="Monthly overview" className="h-full">
      <div>
        <p className="hud-label">Charging spend</p>
        <p className="readout text-4xl text-foreground">{fmtEuro(MONTH_SUMMARY.cost)}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          <span className="readout text-foreground">{fmtEuro(avg, 3)}</span> average per kWh
        </p>
      </div>

      <div className="mt-6">
        <div className="mb-2 flex justify-between text-xs">
          <span className="hud-label">Solar share</span>
          <span className="readout text-solar">{MONTH_SUMMARY.solarPct}%</span>
        </div>
        <div className="flex h-2 overflow-hidden rounded-full bg-muted">
          <span className="bg-solar" style={{ width: `${MONTH_SUMMARY.solarPct}%` }} />
          <span className="bg-grid/70" style={{ width: `${100 - MONTH_SUMMARY.solarPct}%` }} />
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-md border border-border bg-muted/40 px-3 py-2.5">
          <dt className="hud-label">Energy</dt>
          <dd className="readout mt-1 text-foreground">{MONTH_SUMMARY.kWh} kWh</dd>
        </div>
        <div className="rounded-md border border-solar/30 bg-solar/5 px-3 py-2.5">
          <dt className="hud-label">Saved</dt>
          <dd className="readout mt-1 text-solar">{fmtEuro(MONTH_SUMMARY.savedVsPeak)}</dd>
        </div>
      </dl>
    </HudPanel>
  );
}
