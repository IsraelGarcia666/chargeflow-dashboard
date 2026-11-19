import { useEffect, useState } from "react";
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
  const [priceMode, setPriceMode] = useState<"auto" | "manual">("manual");
  const [priceMessage, setPriceMessage] = useState("");
  const [loadingPrices, setLoadingPrices] = useState(false);

  useEffect(() => {
    if (priceMode !== "auto") return;

    const controller = new AbortController();

    async function loadPrices() {
      setLoadingPrices(true);
      setPriceMessage("Loading electricity prices...");

      try {
        const response = await fetch(
          "https://restless-bush-f65b.israelelhuecapantic.workers.dev/",
          { signal: controller.signal },
        );

        if (!response.ok) throw new Error("API unavailable");

        const data = await response.json();
        if (controller.signal.aborted) return;

        const day = data.day?.complete && Number.isFinite(data.day.price) ? data.day.price : null;

        const night =
          data.night?.complete && Number.isFinite(data.night.price) ? data.night.price : null;

        if (day !== null || night !== null) {
          update({
            ...(day !== null ? { price: day } : {}),
            ...(night !== null ? { nightPrice: night } : {}),
          });
        }

        setPriceMessage(
          day !== null && night !== null
            ? "Day and night averages loaded from Pörssisähkö.net (VAT included)."
            : day !== null
              ? "Day average loaded. Night average unavailable; previous value kept."
              : night !== null
                ? "Night average loaded. Day average unavailable; previous value kept."
                : "No complete averages available. Previous values kept; use Manual if needed.",
        );
      } catch {
        if (!controller.signal.aborted) {
          setPriceMessage("Automatic prices unavailable. Use Manual mode.");
        }
      } finally {
        if (!controller.signal.aborted) setLoadingPrices(false);
      }
    }

    void loadPrices();
    return () => controller.abort();
  }, [priceMode, update]);

  return (
    <HudPanel
      kicker="Input data"
      title="Your scenario"
      className="h-full"
      action={
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setPriceMode("manual");
            setPriceMessage("");
            reset();
          }}
          aria-label="Reset inputs to defaults"
        >
          <RotateCcw />
          Reset
        </Button>
      }
    >
      <div className="mb-4 flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Electricity prices:</span>
        <Button
          type="button"
          size="sm"
          variant={priceMode === "auto" ? "cockpit" : "ghost"}
          aria-pressed={priceMode === "auto"}
          onClick={() => setPriceMode("auto")}
        >
          Auto
        </Button>
        <Button
          type="button"
          size="sm"
          variant={priceMode === "manual" ? "cockpit" : "ghost"}
          aria-pressed={priceMode === "manual"}
          onClick={() => setPriceMode("manual")}
        >
          Manual
        </Button>
      </div>

      {priceMode === "auto" && (
        <p role="status" className="mb-4 text-xs text-muted-foreground">
          {loadingPrices
            ? "Loading electricity prices..."
            : priceMessage || "Automatic prices from Pörssisähkö.net"}
        </p>
      )}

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
          label={priceMode === "auto" ? "Day average price" : "Spot price now"}
          unit="c/kWh"
          value={inputs.price}
          min={INPUT_LIMITS.price.min}
          max={INPUT_LIMITS.price.max}
          step={INPUT_LIMITS.price.step}
          onChange={(v) => update({ price: v })}
        />
        <NumberField
          label={priceMode === "auto" ? "Night average price" : "Night spot price"}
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
            {fmtHour(inputs.hour)} ·{" "}
            <span className="text-muted-foreground">{decision.tariff}</span>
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
