import type { ReactNode } from "react";

import {
  ELECTRICITY_TAX,
  NETWORK_BASIC_CHARGE,
  SELLER_BASIC_FEE,
  SELLER_MARGIN,
  STOCKPILE_FEE,
  DAY_DISTRIBUTION,
  NIGHT_DISTRIBUTION,
} from "@/lib/charging";
import { cn } from "@/lib/utils";
import type { Optimizer } from "@/hooks/use-optimizer";

import { HudPanel } from "./HudPanel";

const c = (v: number) => `${v.toFixed(2)} c/kWh`;

export function TariffPanel({ opt }: { opt: Optimizer }) {
  const { inputs, decision } = opt;
  return (
    <HudPanel kicker="Price model" title="Tariff & fees" className="h-full">
      <h3 className="hud-label mb-2">Variable price now</h3>
      <dl className="space-y-1.5 text-sm">
        <Line label="Spot price (your input)">{c(inputs.price)}</Line>
        <Line label="Electricity tax">{c(ELECTRICITY_TAX)}</Line>
        <Line label="Strategic stockpile fee">{c(STOCKPILE_FEE)}</Line>
        <Line label="Seller margin">{c(SELLER_MARGIN)}</Line>
        <Line label={`${decision.tariff}`}>{c(decision.distribution)}</Line>
        <Line label="All-in price" total>
          {c(decision.realPrice)}
        </Line>
      </dl>

      <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
        <Window label="Day · 07:00–21:59" value={c(DAY_DISTRIBUTION)} active={decision.tariff === "Day distribution"} />
        <Window label="Night · 22:00–06:59" value={c(NIGHT_DISTRIBUTION)} active={decision.tariff === "Night distribution"} />
      </div>

      <h3 className="hud-label mb-2 mt-6">Fixed monthly fees</h3>
      <dl className="space-y-1.5 text-sm">
        <Line label="Network basic charge">{NETWORK_BASIC_CHARGE.toFixed(2)} €</Line>
        <Line label="Seller basic fee">{SELLER_BASIC_FEE.toFixed(2)} €</Line>
        <Line label="Total per month" total>
          {decision.fixedMonthlyFees.toFixed(2)} €
        </Line>
      </dl>
      <p className="mt-2 text-xs text-muted-foreground">
        Paid whatever time you charge, so they're kept out of the timing decision.
      </p>
    </HudPanel>
  );
}

function Line({ label, total, children }: { label: string; total?: boolean; children: ReactNode }) {
  return (
    <div className={cn("flex items-baseline justify-between gap-3", total && "border-t border-border pt-1.5")}>
      <dt className={total ? "font-medium text-foreground" : "text-muted-foreground"}>{label}</dt>
      <dd className={cn("readout whitespace-nowrap", total ? "text-primary" : "text-foreground")}>{children}</dd>
    </div>
  );
}

function Window({ label, value, active }: { label: string; value: string; active: boolean }) {
  return (
    <div
      className={cn(
        "rounded-md border px-2.5 py-2",
        active ? "border-primary/50 bg-primary/10 text-primary" : "border-border text-muted-foreground",
      )}
    >
      <p className="font-display font-semibold uppercase tracking-[0.1em]">{label}</p>
      <p className="readout mt-0.5">{value}</p>
    </div>
  );
}
