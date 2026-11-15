import { describe, expect, it } from "vitest";

import { estimateCharge } from "./vehicle";

describe("vehicle estimate", () => {
  it("40 → 80 % of 60 kWh at 2.8 kW with 10 % losses", () => {
    const e = estimateCharge({
      currentPct: 40,
      targetPct: 80,
      capacityKWh: 60,
      chargePowerKW: 2.8,
      consumptionKWhPer100km: 15,
      lossPct: 10,
    });
    expect(e.batteryKWh).toBeCloseTo(24, 10);
    expect(e.wallKWh).toBeCloseTo(24 / 0.9, 10);
    expect(e.hours).toBeCloseTo(24 / 0.9 / 2.8, 10);
    expect(e.addedRangeKm).toBeCloseTo(160, 10);
  });
});
