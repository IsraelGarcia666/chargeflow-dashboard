/**
 * CHARGING LOGIC — single source of truth.
 *
 * ⚠️ PLACEHOLDER: these rules are a stand-in until the original charging logic
 * is supplied. Replace the bodies of these functions with the original code and
 * keep the exported signatures so the dashboard keeps working unchanged.
 *
 * Everything here is pure (no React, no timers, no I/O) so it can be unit-tested
 * and runs fully in the browser for a static deployment.
 */

export type ChargeMode = "solar" | "smart" | "boost";

export interface ChargerConfig {
  /** Usable battery capacity in kWh. */
  batteryKWh: number;
  /** Grid voltage per phase in volts. */
  voltage: number;
  /** Number of AC phases the charger uses. */
  phases: number;
  /** Lowest current (A) the charger can run at; below this it pauses. */
  minCurrentA: number;
  /** Highest current (A) the charger hardware allows. */
  maxCurrentA: number;
  /** Fraction of AC energy that ends up in the battery (0–1). */
  efficiency: number;
  /** Average consumption, used for range estimates (kWh per 100 km). */
  consumptionKWhPer100km: number;
}

export interface ChargeInputs {
  mode: ChargeMode;
  socPct: number;
  targetPct: number;
  /** User-selected current limit in amps. */
  currentLimitA: number;
  solarKW: number;
  homeKW: number;
  /** Whether the current hour is inside the planned smart-charging window. */
  inPlannedWindow: boolean;
}

export interface PowerSplit {
  solarToHome: number;
  solarToCar: number;
  solarToGrid: number;
  gridToHome: number;
  gridToCar: number;
}

export const DEFAULT_CHARGER: ChargerConfig = {
  batteryKWh: 82,
  voltage: 230,
  phases: 3,
  minCurrentA: 6,
  maxCurrentA: 16,
  efficiency: 0.92,
  consumptionKWhPer100km: 16.5,
};

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Converts amps to AC kW for the configured charger. */
export function ampsToKW(amps: number, cfg: ChargerConfig = DEFAULT_CHARGER): number {
  return (amps * cfg.voltage * cfg.phases) / 1000;
}

/** AC power (kW) the charger should draw right now. 0 means paused. */
export function computeChargePower(
  input: ChargeInputs,
  cfg: ChargerConfig = DEFAULT_CHARGER,
): number {
  if (input.socPct >= input.targetPct) return 0;

  const limitA = clamp(input.currentLimitA, cfg.minCurrentA, cfg.maxCurrentA);
  const maxKW = ampsToKW(limitA, cfg);
  const minKW = ampsToKW(cfg.minCurrentA, cfg);
  const surplusKW = Math.max(0, input.solarKW - input.homeKW);

  let kw: number;
  switch (input.mode) {
    case "boost":
      kw = maxKW;
      break;
    case "solar":
      kw = surplusKW >= minKW ? Math.min(surplusKW, maxKW) : 0;
      break;
    case "smart":
      kw = input.inPlannedWindow ? maxKW : surplusKW >= minKW ? Math.min(surplusKW, maxKW) : 0;
      break;
  }

  // Taper above 80% to protect the battery.
  if (input.socPct > 80) {
    const taper = 1 - ((input.socPct - 80) / 20) * 0.6;
    kw = Math.max(kw > 0 ? minKW : 0, kw * taper);
  }
  return kw;
}

/** Energy (kWh, from the wall) still needed to reach the target. */
export function energyToTargetKWh(
  socPct: number,
  targetPct: number,
  cfg: ChargerConfig = DEFAULT_CHARGER,
): number {
  const batteryKWh = (Math.max(0, targetPct - socPct) / 100) * cfg.batteryKWh;
  return batteryKWh / cfg.efficiency;
}

/** Hours to reach target at a given AC power. Infinity when paused. */
export function timeToTargetHours(
  socPct: number,
  targetPct: number,
  powerKW: number,
  cfg: ChargerConfig = DEFAULT_CHARGER,
): number {
  const need = energyToTargetKWh(socPct, targetPct, cfg);
  if (need <= 0) return 0;
  if (powerKW <= 0) return Number.POSITIVE_INFINITY;
  return need / powerKW;
}

/** Estimated driving range in km for a state of charge. */
export function rangeKm(socPct: number, cfg: ChargerConfig = DEFAULT_CHARGER): number {
  return ((socPct / 100) * cfg.batteryKWh * 100) / cfg.consumptionKWhPer100km;
}

/** Splits flows: solar serves home first, then car, then exports; grid covers the rest. */
export function splitPowerSources(chargeKW: number, solarKW: number, homeKW: number): PowerSplit {
  const solarToHome = Math.min(solarKW, homeKW);
  const solarLeft = solarKW - solarToHome;
  const solarToCar = Math.min(solarLeft, chargeKW);
  return {
    solarToHome,
    solarToCar,
    solarToGrid: solarLeft - solarToCar,
    gridToHome: homeKW - solarToHome,
    gridToCar: chargeKW - solarToCar,
  };
}

/** Cost of grid energy for a session slice. */
export function sessionCost(gridKWh: number, pricePerKWh: number): number {
  return gridKWh * pricePerKWh;
}

/**
 * Picks the cheapest hours between `fromHour` and `readyByHour` (wrapping past
 * midnight) to deliver `kWhNeeded` at `powerKW`. Returns the chosen hours (0–23).
 */
export function planChargingWindow(
  hourlyPrices: number[],
  kWhNeeded: number,
  powerKW: number,
  fromHour: number,
  readyByHour: number,
): number[] {
  if (kWhNeeded <= 0 || powerKW <= 0) return [];
  const hoursNeeded = Math.ceil(kWhNeeded / powerKW);
  const span = (readyByHour - fromHour + 24) % 24 || 24;
  const candidates = Array.from({ length: span }, (_, i) => (fromHour + i) % 24);
  return candidates
    .map((h) => ({ h, p: hourlyPrices[h] ?? Number.POSITIVE_INFINITY }))
    .sort((a, b) => a.p - b.p || a.h - b.h)
    .slice(0, hoursNeeded)
    .map((c) => c.h)
    .sort((a, b) => a - b);
}
