import { describe, expect, it } from "vitest";

import {
  DEFAULT_INPUTS,
  FIXED_MONTHLY_FEES,
  allInPrice,
  bestHour,
  computeDecision,
  dailySimulation,
  distributionFor,
  priceAlert,
  pyRound,
} from "./charging";

describe("app.py translation", () => {
  it("defaults match the original inputs, with 2.8 kW EV demand", () => {
    expect(DEFAULT_INPUTS).toEqual({ solar: 1.5, price: 2.0, demand: 2.8, nightPrice: 2.0, hour: 12 });
  });

  it("all-in price adds tax 2.81, stockpile 0.02 and margin 0.6 to spot + distribution", () => {
    expect(allInPrice(2, 3.3)).toBeCloseTo(8.73, 10);
    expect(allInPrice(2, 1.42)).toBeCloseTo(6.85, 10);
  });

  it("uses day distribution 3.3 for 07:00–21:59 and night 1.42 otherwise", () => {
    expect(distributionFor(6)).toBe(1.42);
    expect(distributionFor(7)).toBe(3.3);
    expect(distributionFor(21)).toBe(3.3);
    expect(distributionFor(22)).toBe(1.42);
  });

  it("default scenario: grid 1.3 kW, cost 0.11 €, night 0.19 €, BEST saving 8 cents", () => {
    const d = computeDecision(DEFAULT_INPUTS);
    expect(d.realPrice).toBeCloseTo(8.73, 10);
    expect(d.grid).toBeCloseTo(1.3, 10);
    expect(d.cost).toBeCloseTo(0.11349, 10);
    expect(d.fullGridCost).toBeCloseTo(0.24444, 10);
    expect(d.solarSavings).toBeCloseTo(0.13095, 10);
    expect(d.nightCost).toBeCloseTo(0.1918, 10);
    expect(d.savings).toBeCloseTo(0.07831, 10);
    expect(d.recommendation).toBe("BEST");
    expect(d.explanation).toBe("BEST — Charging now saves 8 cents compared to night");
  });

  it("BEST when solar covers all demand", () => {
    const d = computeDecision({ ...DEFAULT_INPUTS, solar: 3 });
    expect(d.grid).toBe(0);
    expect(d.explanation).toBe("BEST — Charging fully with solar");
  });

  it("WAIT when night is cheaper", () => {
    const d = computeDecision({ ...DEFAULT_INPUTS, solar: 0, price: 10 });
    expect(d.recommendation).toBe("WAIT");
    expect(d.explanation).toBe(`WAIT — Night is cheaper by ${Math.abs(pyRound(d.savings * 100))} cents`);
  });

  it("GOOD when now and night differ by less than 1 cent", () => {
    // Night hour, no solar, same spot price: identical cost.
    const d = computeDecision({ solar: 0, price: 5, demand: 2.8, nightPrice: 5, hour: 23 });
    expect(d.savings).toBeCloseTo(0, 10);
    expect(d.recommendation).toBe("GOOD");
    expect(d.explanation).toBe("GOOD — Cost is similar now and at night");
  });

  it("fixed monthly fees are 10.99 + 4.96 and not part of the costs", () => {
    expect(FIXED_MONTHLY_FEES).toBeCloseTo(15.95, 10);
    const d = computeDecision(DEFAULT_INPUTS);
    expect(d.cost + d.solarSavings).toBeCloseTo(d.fullGridCost, 10);
  });

  it("price alerts at ≤ 0 and > 100 c/kWh", () => {
    expect(priceAlert(0)).toBe("negative");
    expect(priceAlert(100)).toBeNull();
    expect(priceAlert(100.1)).toBe("very-high");
  });

  it("rounds cents like Python (half to even)", () => {
    expect(pyRound(0.5)).toBe(0);
    expect(pyRound(1.5)).toBe(2);
    expect(pyRound(2.5)).toBe(2);
    expect(pyRound(-2.5)).toBe(-2);
    expect(pyRound(7.831)).toBe(8);
  });

  it("daily simulation: first cheapest hour like pandas idxmin", () => {
    const sim = dailySimulation(DEFAULT_INPUTS);
    expect(sim).toHaveLength(24);
    expect(sim[12]?.price).toBeCloseTo(8.73, 10);
    expect(sim[0]?.price).toBeCloseTo(6.85, 10);
    expect(bestHour(sim).hour).toBe(0);
  });
});
