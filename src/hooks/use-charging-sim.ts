import { useCallback, useEffect, useMemo, useState } from "react";

import {
  DEFAULT_CHARGER,
  ampsToKW,
  computeChargePower,
  energyToTargetKWh,
  planChargingWindow,
  rangeKm,
  sessionCost,
  splitPowerSources,
  timeToTargetHours,
  type ChargeMode,
} from "@/lib/charging";
import { HOURLY_PRICES, homeLoadAt, solarAt } from "@/lib/energy-data";

/** Simulated minutes that pass per real second. */
const SIM_MINUTES_PER_TICK = 3;
const TICK_MS = 1000;

export interface SimState {
  hour: number;
  socPct: number;
  targetPct: number;
  mode: ChargeMode;
  currentLimitA: number;
  readyByHour: number;
  active: boolean;
  sessionKWh: number;
  sessionSolarKWh: number;
  sessionCost: number;
}

const INITIAL: SimState = {
  hour: 13,
  socPct: 46,
  targetPct: 80,
  mode: "smart",
  currentLimitA: 16,
  readyByHour: 7,
  active: true,
  sessionKWh: 0,
  sessionSolarKWh: 0,
  sessionCost: 0,
};

function derive(s: SimState) {
  const cfg = DEFAULT_CHARGER;
  const hourInt = Math.floor(s.hour) % 24;
  const solarKW = solarAt(s.hour);
  const homeKW = homeLoadAt(s.hour);
  const price = HOURLY_PRICES[hourInt] ?? 0;
  const maxKW = ampsToKW(s.currentLimitA, cfg);
  const plan =
    s.mode === "smart"
      ? planChargingWindow(
          HOURLY_PRICES,
          energyToTargetKWh(s.socPct, s.targetPct, cfg),
          maxKW,
          hourInt,
          s.readyByHour,
        )
      : [];
  const chargeKW = s.active
    ? computeChargePower(
        {
          mode: s.mode,
          socPct: s.socPct,
          targetPct: s.targetPct,
          currentLimitA: s.currentLimitA,
          solarKW,
          homeKW,
          inPlannedWindow: plan.includes(hourInt),
        },
        cfg,
      )
    : 0;
  const split = splitPowerSources(chargeKW, solarKW, homeKW);
  return {
    solarKW,
    homeKW,
    price,
    maxKW,
    plan,
    chargeKW,
    split,
    rangeKm: rangeKm(s.socPct, cfg),
    hoursToTarget: timeToTargetHours(s.socPct, s.targetPct, chargeKW, cfg),
    kWhToTarget: energyToTargetKWh(s.socPct, s.targetPct, cfg),
  };
}

function step(s: SimState): SimState {
  const d = derive(s);
  const dtH = SIM_MINUTES_PER_TICK / 60;
  const wallKWh = d.chargeKW * dtH;
  const batteryKWh = wallKWh * DEFAULT_CHARGER.efficiency;
  const socPct = Math.min(s.targetPct, s.socPct + (batteryKWh / DEFAULT_CHARGER.batteryKWh) * 100);
  return {
    ...s,
    hour: (s.hour + dtH) % 24,
    socPct: wallKWh > 0 ? socPct : s.socPct,
    sessionKWh: s.sessionKWh + wallKWh,
    sessionSolarKWh: s.sessionSolarKWh + d.split.solarToCar * dtH,
    sessionCost: s.sessionCost + sessionCost(d.split.gridToCar * dtH, d.price),
  };
}

export function useChargingSim() {
  const [state, setState] = useState<SimState>(INITIAL);

  useEffect(() => {
    const id = setInterval(() => setState(step), TICK_MS);
    return () => clearInterval(id);
  }, []);

  const derived = useMemo(() => derive(state), [state]);

  const update = useCallback(
    (patch: Partial<SimState>) => setState((s) => ({ ...s, ...patch })),
    [],
  );
  const toggleActive = useCallback(
    () =>
      setState((s) =>
        s.active
          ? { ...s, active: false }
          : { ...s, active: true, sessionKWh: 0, sessionSolarKWh: 0, sessionCost: 0 },
      ),
    [],
  );

  return { state, derived, update, toggleActive };
}

export type ChargingSim = ReturnType<typeof useChargingSim>;
