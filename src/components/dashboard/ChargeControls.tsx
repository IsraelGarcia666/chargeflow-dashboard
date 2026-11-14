import { Play, Rocket, Square, Sun, Timer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { DEFAULT_CHARGER, ampsToKW, type ChargeMode } from "@/lib/charging";
import { fmtHour, fmtKW } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ChargingSim } from "@/hooks/use-charging-sim";

import { HudPanel } from "./HudPanel";

const MODES: { id: ChargeMode; label: string; hint: string; icon: typeof Sun }[] = [
  { id: "solar", label: "Solar", hint: "Only surplus sun", icon: Sun },
  { id: "smart", label: "Smart", hint: "Cheapest hours", icon: Timer },
  { id: "boost", label: "Boost", hint: "Full power now", icon: Rocket },
];

const READY_BY = [5, 6, 7, 8, 9];

export function ChargeControls({ sim }: { sim: ChargingSim }) {
  const { state, update, toggleActive } = sim;

  return (
    <HudPanel kicker="Control" title="Charging mode" className="h-full">
      <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Charging mode">
        {MODES.map(({ id, label, hint, icon: Icon }) => {
          const active = state.mode === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => update({ mode: id })}
              className={cn(
                "flex cursor-pointer flex-col items-start gap-2 rounded-md border p-3 text-left transition-colors",
                active
                  ? "glow border-primary/60 bg-primary/10 text-primary"
                  : "border-border bg-muted/40 text-muted-foreground hover:border-primary/30 hover:text-foreground",
              )}
            >
              <Icon className="size-4" />
              <span className="font-display text-sm font-semibold uppercase tracking-[0.12em]">
                {label}
              </span>
              <span className="text-[0.7rem] leading-tight opacity-80">{hint}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 space-y-6">
        <Control label="Charge target" value={`${state.targetPct}%`}>
          <Slider
            min={50}
            max={100}
            step={5}
            value={[state.targetPct]}
            onValueChange={([v = state.targetPct]) => update({ targetPct: v })}
            aria-label="Charge target"
          />
        </Control>

        <Control
          label="Current limit"
          value={`${state.currentLimitA} A · ${fmtKW(ampsToKW(state.currentLimitA))} kW`}
        >
          <Slider
            min={DEFAULT_CHARGER.minCurrentA}
            max={DEFAULT_CHARGER.maxCurrentA}
            step={1}
            value={[state.currentLimitA]}
            onValueChange={([v = state.currentLimitA]) => update({ currentLimitA: v })}
            aria-label="Current limit"
          />
        </Control>

        <div className={cn(state.mode !== "smart" && "pointer-events-none opacity-40")}>
          <p className="hud-label mb-2">Ready by</p>
          <div className="flex gap-1.5">
            {READY_BY.map((h) => (
              <button
                key={h}
                type="button"
                aria-pressed={state.readyByHour === h}
                disabled={state.mode !== "smart"}
                onClick={() => update({ readyByHour: h })}
                className={cn(
                  "readout flex-1 cursor-pointer rounded-md border py-1.5 text-xs transition-colors",
                  state.readyByHour === h
                    ? "border-primary/60 bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:text-foreground",
                )}
              >
                {fmtHour(h)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-auto pt-6">
        <Button
          variant={state.active ? "halt" : "cockpit"}
          size="lg"
          className="w-full"
          onClick={toggleActive}
        >
          {state.active ? <Square /> : <Play />}
          {state.active ? "Stop session" : "Start session"}
        </Button>
      </div>
    </HudPanel>
  );
}

function Control({
  label,
  value,
  children,
}: {
  label: string;
  value: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between">
        <span className="hud-label">{label}</span>
        <span className="readout text-sm text-foreground">{value}</span>
      </div>
      {children}
    </div>
  );
}
