import { useCallback, useEffect, useMemo, useState } from "react";

import {
  DEFAULT_INPUTS,
  bestHour,
  computeDecision,
  dailySimulation,
  flowSplit,
  type DecisionInputs,
} from "@/lib/charging";
import { DEFAULT_VEHICLE, estimateCharge, type VehicleConfig } from "@/lib/vehicle";

/** Real milliseconds per simulated hour while autoplay runs. */
const AUTOPLAY_MS = 1500;
const VEHICLE_KEY = "voltreal.vehicle.v1";

export function useOptimizer() {
  const [inputs, setInputs] = useState<DecisionInputs>(DEFAULT_INPUTS);
  const [playing, setPlaying] = useState(false);
  const [vehicle, setVehicleState] = useState<VehicleConfig | null>(null);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setInputs((s) => ({ ...s, hour: (s.hour + 1) % 24 })), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [playing]);

  // Saved vehicle settings are read after hydration (browser storage only).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(VEHICLE_KEY);
      if (raw) setVehicleState({ ...DEFAULT_VEHICLE, ...(JSON.parse(raw) as Partial<VehicleConfig>) });
    } catch {
      /* ignore unreadable storage */
    }
  }, []);

  const setVehicle = useCallback((cfg: VehicleConfig | null) => {
    setVehicleState(cfg);
    try {
      if (cfg) window.localStorage.setItem(VEHICLE_KEY, JSON.stringify(cfg));
      else window.localStorage.removeItem(VEHICLE_KEY);
    } catch {
      /* ignore storage errors */
    }
  }, []);

  const update = useCallback(
    (patch: Partial<DecisionInputs>) => setInputs((s) => ({ ...s, ...patch })),
    [],
  );
  const reset = useCallback(() => {
    setPlaying(false);
    setInputs(DEFAULT_INPUTS);
  }, []);

  const decision = useMemo(() => computeDecision(inputs), [inputs]);
  const simulation = useMemo(() => dailySimulation(inputs), [inputs]);
  const best = useMemo(() => bestHour(simulation), [simulation]);
  const flow = useMemo(() => flowSplit(inputs), [inputs]);
  const estimate = useMemo(() => (vehicle ? estimateCharge(vehicle) : null), [vehicle]);

  return {
    inputs,
    update,
    reset,
    playing,
    setPlaying,
    decision,
    simulation,
    best,
    flow,
    vehicle,
    setVehicle,
    estimate,
  };
}

export type Optimizer = ReturnType<typeof useOptimizer>;
