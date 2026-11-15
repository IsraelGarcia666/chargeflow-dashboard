import { AlertTriangle, Pause, Play, RotateCcw, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { INPUT_LIMITS, priceAlert } from "@/lib/charging";
import { fmtHour } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Optimizer } from "@/hooks/use-optimizer";

import { HudPanel } from "./HudPanel";
import { NumberField } from "./NumberField";

export function InputPanel({ opt }: { opt: Optimizer }) {
  const { inputs, update, reset, playing, setPlaying, decision } = opt;
  const alert = priceAlert(inputs.price);

  return (
    <HudPanel
      kicker="Input data"
      title="Your scenario"
      className="h-full"
      action={
        <Button variant="ghost" size="sm" onClick={reset} aria-label="Reset inputs to defaults">
          <RotateCcw />
          Reset
        </Button>
      }
    >
      <div className="grid grid-cols-2 items-end gap-x-3 gap-y-4">
        <NumberField
          label="Solar production"
          unit="kW"
          value={inputs.solar}
          min={INPUT_LIMITS.solar.min}
          step={INPUT_LIMITS.solar.step}
          onChange={(v) => update({ solar: v })}
        />
        <NumberField
          label="EV charging demand"
          unit="kW"
          value={inputs.demand}
          min={INPUT_LIMITS.demand.min}
          step={INPUT_LIMITS.demand.step}
          onChange={(v) => update({ demand: v })}
        />
        <NumberField
          label="Spot price now"
          unit="c/kWh"
          value={inputs.price}
          min={INPUT_LIMITS.price.min}
          max={INPUT_LIMITS.price.max}
          step={INPUT_LIMITS.price.step}
          onChange={(v) => update({ price: v })}
        />
        <NumberField
          label="Night spot price"
          unit="c/kWh"
          value={inputs.nightPrice}
          min={INPUT_LIMITS.nightPrice.min}
          max={INPUT_LIMITS.nightPrice.max}
          step={INPUT_LIMITS.nightPrice.step}
          onChange={(v) => update({ nightPrice: v })}
        />
      </div>

      {alert && (
        <p
          role="status"
          className={cn(
            "mt-4 flex items-center gap-2 rounded-md border px-3 py-2 text-sm",
            alert === "negative"
              ? "border-solar/40 bg-solar/10 text-solar"
              : "border-brand/50 bg-brand/10 text-brand",
          )}
        >
          {alert === "negative" ? <Zap className="size-4" /> : <AlertTriangle className="size-4" />}
          {alert === "negative"
            ? "Spot price is zero or negative"
            : "Very high electricity price — avoid charging"}
        </p>
      )}

      <div className="mt-6">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span className="hud-label">Selected hour</span>
          <span className="readout text-sm text-foreground">
            {fmtHour(inputs.hour)} · <span className="text-muted-foreground">{decision.tariff}</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Slider
            min={INPUT_LIMITS.hour.min}
            max={INPUT_LIMITS.hour.max}
            step={INPUT_LIMITS.hour.step}
            value={[inputs.hour]}
            onValueChange={([v = inputs.hour]) => update({ hour: v })}
            aria-label="Selected hour"
            className="flex-1"
          />
          <Button
            variant="cockpit"
            size="icon"
            onClick={() => setPlaying(!playing)}
            aria-label={playing ? "Pause autoplay" : "Play through the hours"}
            aria-pressed={playing}
          >
            {playing ? <Pause /> : <Play />}
          </Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Play steps through the day one hour at a time. Your other inputs stay the same.
        </p>
      </div>
    </HudPanel>
  );
}
