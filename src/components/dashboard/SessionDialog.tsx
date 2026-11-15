import { useEffect, useId, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { validateEntry, type SessionEntry } from "@/lib/session-log";

import { NumberField } from "./NumberField";

type Draft = Omit<SessionEntry, "id">;

const blank = (): Draft => ({
  date: new Date().toISOString().slice(0, 10),
  durationMin: 60,
  kWh: 2.8,
  solarKWh: 0,
  cost: 0,
});

export function SessionDialog({
  open,
  onOpenChange,
  initial,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: SessionEntry | null;
  onSave: (d: Draft) => void;
}) {
  const dateId = useId();
  const [d, setD] = useState<Draft>(blank);
  useEffect(() => {
    if (!open) return;
    if (initial) {
      const { id: _id, ...rest } = initial;
      setD(rest);
    } else setD(blank());
  }, [open, initial]);

  const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }));
  const error = validateEntry(d);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display tracking-[0.04em]">
            {initial ? "Edit charging session" : "Record a charging session"}
          </DialogTitle>
          <DialogDescription>
            Enter the numbers from your charger, car app or electricity bill. They're saved only in
            this browser.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-x-3 gap-y-4">
          <div>
            <label htmlFor={dateId} className="hud-label mb-1.5 block">
              Date
            </label>
            <Input
              id={dateId}
              type="date"
              value={d.date}
              onChange={(e) => set({ date: e.target.value })}
              className="readout h-10 bg-muted/40"
            />
          </div>
          <NumberField label="Duration" unit="min" step={1} min={0} value={d.durationMin} onChange={(v) => set({ durationMin: v })} />
          <NumberField label="Energy consumed" unit="kWh" step={0.1} min={0} value={d.kWh} onChange={(v) => set({ kWh: v })} />
          <NumberField label="From solar" unit="kWh" step={0.1} min={0} value={d.solarKWh} onChange={(v) => set({ solarKWh: v })} />
          <NumberField label="Electricity cost" unit="€" step={0.01} min={0} value={d.cost} onChange={(v) => set({ cost: v })} className="col-span-2 sm:col-span-1" />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="cockpit"
            disabled={!!error}
            onClick={() => {
              onSave(d);
              onOpenChange(false);
            }}
          >
            Save session
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
