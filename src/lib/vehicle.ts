/**
 * OPTIONAL VEHICLE ESTIMATE — separate from the original charging decision
 * logic in charging.ts. All values come from user-entered settings; nothing is
 * read from a real vehicle.
 */

export interface VehicleConfig {
  /** Current battery level (%). */
  currentPct: number;
  /** Target charge level (%). */
  targetPct: number;
  /** Usable battery capacity (kWh). */
  capacityKWh: number;
  /** Charging power (kW). */
  chargePowerKW: number;
  /** Vehicle consumption (kWh per 100 km). */
  consumptionKWhPer100km: number;
  /** Charging losses (% of energy drawn from the wall). */
  lossPct: number;
}

export const DEFAULT_VEHICLE: VehicleConfig = {
  currentPct: 40,
  targetPct: 80,
  capacityKWh: 60,
  chargePowerKW: 2.8,
  consumptionKWhPer100km: 17,
  lossPct: 10,
};

export interface VehicleEstimate {
  /** Energy that must end up in the battery (kWh). */
  batteryKWh: number;
  /** Energy drawn from the wall including losses (kWh). */
  wallKWh: number;
  /** Charging duration (hours). Infinity when power is 0. */
  hours: number;
  /** Driving range added by this charge (km). */
  addedRangeKm: number;
  /** Estimated range at current level (km). */
  currentRangeKm: number;
  /** Estimated range at target level (km). */
  targetRangeKm: number;
}

const rangeFor = (pct: number, cfg: VehicleConfig) =>
  cfg.consumptionKWhPer100km > 0
    ? ((pct / 100) * cfg.capacityKWh * 100) / cfg.consumptionKWhPer100km
    : 0;

export function estimateCharge(cfg: VehicleConfig): VehicleEstimate {
  const batteryKWh = (Math.max(0, cfg.targetPct - cfg.currentPct) / 100) * cfg.capacityKWh;
  const efficiency = 1 - Math.min(Math.max(cfg.lossPct, 0), 99) / 100;
  const wallKWh = batteryKWh / efficiency;
  const hours =
    batteryKWh <= 0 ? 0 : cfg.chargePowerKW > 0 ? wallKWh / cfg.chargePowerKW : Number.POSITIVE_INFINITY;
  const currentRangeKm = rangeFor(cfg.currentPct, cfg);
  const targetRangeKm = rangeFor(Math.max(cfg.currentPct, cfg.targetPct), cfg);
  return {
    batteryKWh,
    wallKWh,
    hours,
    addedRangeKm: targetRangeKm - currentRangeKm,
    currentRangeKm,
    targetRangeKm,
  };
}

/** Returns an error message, or null when every value is valid. */
export function validateVehicle(cfg: VehicleConfig): string | null {
  if (!(cfg.currentPct >= 0 && cfg.currentPct <= 100)) return "Battery level must be 0–100 %.";
  if (!(cfg.targetPct >= 0 && cfg.targetPct <= 100)) return "Target must be 0–100 %.";
  if (!(cfg.capacityKWh > 0)) return "Battery capacity must be above 0 kWh.";
  if (!(cfg.chargePowerKW > 0)) return "Charging power must be above 0 kW.";
  if (!(cfg.consumptionKWhPer100km > 0)) return "Consumption must be above 0 kWh/100 km.";
  if (!(cfg.lossPct >= 0 && cfg.lossPct < 100)) return "Charging losses must be 0–99 %.";
  return null;
}
