import { CheckCircle2, CircleDot, Clock3 } from "lucide-react";
import type { ReactNode } from "react";

import { fmtCents, fmtEuroCents, fmtKW } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Optimizer } from "@/hooks/use-optimizer";

import { DataTag, HudPanel } from "./HudPanel";

export function RecommendationBox({ opt, className }: { opt: Optimizer; className?: string }) {
  const { recommendation, explanation } = opt.decision;
  const styles = {
    BEST: { box: "border-solar/50 bg-solar/10 text-solar", icon: <CheckCircle2 /> },
    GOOD: { box: "border-grid/50 bg-grid/10 text-grid", icon: <CircleDot /> },
    WAIT: { box: "border-destructive/50 bg-destructive/10 text-destructive", icon: <Clock3 /> },
  }[recommendation];
  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-md border px-4 py-3 [&_svg]:mt-0.5 [&_svg]:size-5 [&_svg]:shrink-0",
        styles.box,
        className,
      )}
    >
      {styles.icon}
      <p className="font-medium">{explanation}</p>
    </div>
  );
}

export function ResultsPanel({ opt }: { opt: Optimizer }) {
  const d = opt.decision;
  return (
    <HudPanel
      kicker={
        <>
          Results <DataTag kind="calculated" />
        </>
      }
      title="Now vs. night"
      className="h-full"
    >
      <p className="-mt-3 mb-5 text-xs text-muted-foreground">
        Costs are for one hour of charging at {fmtKW(opt.inputs.demand)} kW. Variable costs only.
      </p>
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="hud-label mb-3 text-primary">Now</h3>
          <dl className="space-y-2.5">
            <Row label="Variable all-in price now">{fmtCents(d.realPrice)}</Row>
            <Row label="Grid usage now">{fmtKW(d.grid)} kW</Row>
            <Row label="Without solar, you would pay">{fmtEuroCents(d.fullGridCost)}</Row>
            <Row label="With solar, you pay now">{fmtEuroCents(d.cost)}</Row>
            <Row label="Savings from solar" accent>
              {fmtEuroCents(d.solarSavings)}
            </Row>
          </dl>
        </div>
        <div>
          <h3 className="hud-label mb-3 text-primary">Decision</h3>
          <dl className="space-y-2.5">
            <Row label="Night all-in price">{fmtCents(d.nightRealPrice)}</Row>
            <Row label="Cost if you charge at night">{fmtEuroCents(d.nightCost)}</Row>
            <Row label="Money saved by charging now" accent={d.savings > 0}>
              {fmtEuroCents(d.savings)}
            </Row>
          </dl>
          <RecommendationBox opt={opt} className="mt-4" />
          <p className="mt-3 text-xs text-muted-foreground">
            Fixed monthly fees excluded from timing decision:{" "}
            <span className="readout text-foreground">{d.fixedMonthlyFees.toFixed(2)} €/month</span>
          </p>
        </div>
      </div>
    </HudPanel>
  );
}

function Row({ label, accent, children }: { label: string; accent?: boolean; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/60 pb-2 last:border-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className={cn("readout whitespace-nowrap text-sm", accent ? "text-solar" : "text-foreground")}>
        {children}
      </dd>
    </div>
  );
}
