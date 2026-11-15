import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DEFAULT_VEHICLE, validateVehicle, type VehicleConfig } from "@/lib/vehicle";

import { NumberField } from "./NumberField";

export function VehicleDialog({
  open,
  onOpenChange,
  initial,
  onSave,
  onRemove,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: VehicleConfig | null;
  onSave: (cfg: VehicleConfig) => void;
  onRemove: () => void;
}) {
  const [cfg, setCfg] = useState<VehicleConfig>(initial ?? DEFAULT_VEHICLE);
  useEffect(() => {
    if (open) setCfg(initial ?? DEFAULT_VEHICLE);
  }, [open, initial]);

  const error = validateVehicle(cfg);
  const set = (patch: Partial<VehicleConfig>) => setCfg((c) => ({ ...c, ...patch }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display tracking-[0.04em]">Vehicle estimate</DialogTitle>
          <DialogDescription>
            Enter your car's numbers by hand. VoltReal isn't connected to your car, so battery and
            range are estimates. They don't change the BEST / GOOD / WAIT recommendation.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-x-3 gap-y-4">
          <NumberField label="Current battery" unit="%" step={1} min={0} max={100} value={cfg.currentPct} onChange={(v) => set({ currentPct: v })} />
          <NumberField label="Target charge" unit="%" step={1} min={0} max={100} value={cfg.targetPct} onChange={(v) => set({ targetPct: v })} />
          <NumberField label="Usable capacity" unit="kWh" step={0.5} min={0.1} value={cfg.capacityKWh} onChange={(v) => set({ capacityKWh: v })} />
          <NumberField label="Charging power" unit="kW" step={0.1} min={0.1} value={cfg.chargePowerKW} onChange={(v) => set({ chargePowerKW: v })} />
          <NumberField label="Consumption" unit="kWh/100km" step={0.1} min={0.1} value={cfg.consumptionKWhPer100km} onChange={(v) => set({ consumptionKWhPer100km: v })} />
          <NumberField label="Charging losses" unit="%" step={1} min={0} max={99} value={cfg.lossPct} onChange={(v) => set({ lossPct: v })} />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}

        <DialogFooter className="gap-2 sm:justify-between">
          {initial ? (
            <Button
              variant="ghost"
              onClick={() => {
                onRemove();
                onOpenChange(false);
              }}
            >
              Remove vehicle
            </Button>
          ) : (
            <span />
          )}
          <Button
            variant="cockpit"
            disabled={!!error}
            onClick={() => {
              onSave(cfg);
              onOpenChange(false);
            }}
          >
            Save estimate
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
