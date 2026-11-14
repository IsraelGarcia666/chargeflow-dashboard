/**
 * CHARGING DECISION LOGIC — TypeScript translation of the original Streamlit
 * app (app.py, "EV Charging Optimizer").
 *
 * The formulas, constants and recommendation rules below mirror app.py line for
 * line. Do not change them without changing the reference implementation.
 *
 * Units follow the original: prices in c/kWh, power in kW, money in €.
 * Costs are for one hour of charging at the given kW (kW × c/kWh / 100 = €).
 *
 * Everything here is pure (no React, no timers, no I/O).
 */

// ---------- PRICE COMPONENTS (variable, c/kWh) ----------
export const ELECTRICITY_TAX = 2.81; // Electricity tax 1
export const STOCKPILE_FEE = 0.02; // Strategic stockpile fee
export const SELLER_MARGIN = 0.6; // Electricity seller margin

// ---------- DISTRIBUTION (c/kWh) ----------
export const DAY_DISTRIBUTION = 3.3; // 07:00–21:59
export const NIGHT_DISTRIBUTION = 1.42; // 22:00–06:59

// ---------- FIXED MONTHLY FEES (€/month) — never part of the timing decision ----------
export const NETWORK_BASIC_CHARGE = 10.99;
export const SELLER_BASIC_FEE = 4.96;
export const FIXED_MONTHLY_FEES = NETWORK_BASIC_CHARGE + SELLER_BASIC_FEE;

// ---------- INPUT LIMITS / DEFAULTS (as in app.py number inputs) ----------
export const INPUT_LIMITS = {
  solar: { min: 0, step: 0.1 },
  price: { min: -100, max: 500, step: 0.1 },
  demand: { min: 0, step: 0.1 },
  nightPrice: { min: -100, max: 500, step: 0.1 },
  hour: { min: 0, max: 23, step: 1 },
} as const;

export interface DecisionInputs {
  /** Solar production (kW). */
  solar: number;
  /** Spot electricity price now (c/kWh). */
  price: number;
  /** EV charging demand (kW). */
  demand: number;
  /** Night spot electricity price (c/kWh). */
  nightPrice: number;
  /** Selected hour of day (0–23). */
  hour: number;
}

export const DEFAULT_INPUTS: DecisionInputs = {
  solar: 1.5,
  price: 2.0,
  demand: 2.8,
  nightPrice: 2.0,
  hour: 12,
};

export type Recommendation = "BEST" | "GOOD" | "WAIT";
export type Tariff = "Day distribution" | "Night distribution";

/** Python's built-in round() for a float to an integer (round half to even). */
export function pyRound(x: number): number {
  const floor = Math.floor(x);
  const diff = x - floor;
  if (diff === 0.5) return floor % 2 === 0 ? floor : floor + 1;
  return Math.round(x);
}

/** Day/night distribution price for an hour: 07:00–21:59 day, 22:00–06:59 night. */
export function distributionFor(hour: number): number {
  return 7 <= hour && hour < 22 ? DAY_DISTRIBUTION : NIGHT_DISTRIBUTION;
}

export function tariffFor(hour: number): Tariff {
  return 7 <= hour && hour < 22 ? "Day distribution" : "Night distribution";
}

/** Variable all-in price (c/kWh): spot + tax + stockpile fee + margin + distribution. */
export function allInPrice(spot: number, distribution: number): number {
  return spot + ELECTRICITY_TAX + STOCKPILE_FEE + SELLER_MARGIN + distribution;
}

export type PriceAlert = "negative" | "very-high" | null;

/** Spot price alert shown under the price input. */
export function priceAlert(price: number): PriceAlert {
  if (price <= 0) return "negative";
  if (price > 100) return "very-high";
  return null;
}

export interface Decision {
  distribution: number;
  tariff: Tariff;
  /** Variable all-in price now (c/kWh). */
  realPrice: number;
  /** Grid usage now after solar (kW). */
  grid: number;
  /** What you pay now, after solar (€). */
  cost: number;
  /** What you would pay now without solar (€). */
  fullGridCost: number;
  /** Savings created by solar (€). */
  solarSavings: number;
  /** Night all-in price (c/kWh), always night distribution. */
  nightRealPrice: number;
  /** Night grid usage = full demand, no solar (kW). */
  nightGrid: number;
  /** Cost if you charge at night (€). */
  nightCost: number;
  /** Positive = charging now is better; negative = night is cheaper (€). */
  savings: number;
  savingsCents: number;
  recommendation: Recommendation;
  /** Explanation text as in the original app. */
  explanation: string;
  fixedMonthlyFees: number;
}

/** Recommendation rule copied from the original Excel / app.py logic. */
export function recommend(grid: number, savings: number): Recommendation {
  if (grid === 0) return "BEST";
  if (savings > 0) return "BEST";
  if (Math.abs(savings) < 0.01) return "GOOD";
  return "WAIT";
}

export function explain(rec: Recommendation, grid: number, savings: number): string {
  const savingsCents = pyRound(savings * 100);
  if (rec === "BEST") {
    if (grid === 0) return "BEST — Charging fully with solar";
    return `BEST — Charging now saves ${Math.abs(savingsCents)} cents compared to night`;
  }
  if (rec === "GOOD") return "GOOD — Cost is similar now and at night";
  return `WAIT — Night is cheaper by ${Math.abs(savingsCents)} cents`;
}

export function computeDecision(input: DecisionInputs): Decision {
  const { solar, price, demand, nightPrice, hour } = input;

  const distribution = distributionFor(hour);
  const realPrice = allInPrice(price, distribution);

  const grid = Math.max(0, demand - solar);
  const cost = (grid * realPrice) / 100;
  const fullGridCost = (demand * realPrice) / 100;
  const solarSavings = fullGridCost - cost;

  const nightRealPrice = allInPrice(nightPrice, NIGHT_DISTRIBUTION);
  const nightGrid = demand;
  const nightCost = (nightGrid * nightRealPrice) / 100;

  const savings = nightCost - cost;
  const recommendation = recommend(grid, savings);

  return {
    distribution,
    tariff: tariffFor(hour),
    realPrice,
    grid,
    cost,
    fullGridCost,
    solarSavings,
    nightRealPrice,
    nightGrid,
    nightCost,
    savings,
    savingsCents: pyRound(savings * 100),
    recommendation,
    explanation: explain(recommendation, grid, savings),
    fixedMonthlyFees: FIXED_MONTHLY_FEES,
  };
}

export interface SimulationHour {
  hour: number;
  /** All-in price (c/kWh). */
  price: number;
  /** Grid usage (kW). */
  grid: number;
  /** Cost (€). */
  cost: number;
  tariff: Tariff;
}

/**
 * Daily simulation from app.py: the same spot price and solar value for every
 * hour; only the distribution changes between day and night.
 */
export function dailySimulation(input: DecisionInputs): SimulationHour[] {
  return Array.from({ length: 24 }, (_, h) => {
    const price = allInPrice(input.price, distributionFor(h));
    const grid = Math.max(0, input.demand - input.solar);
    return { hour: h, price, grid, cost: (grid * price) / 100, tariff: tariffFor(h) };
  });
}

/** First hour with the lowest simulated cost (pandas idxmin behaviour). */
export function bestHour(sim: SimulationHour[]): { hour: number; cost: number } {
  let best = sim[0] ?? { hour: 0, cost: 0 };
  for (const s of sim) if (s.cost < best.cost) best = s;
  return { hour: best.hour, cost: best.cost };
}

/**
 * Display helper for the energy-flow picture (not part of app.py's decision):
 * solar covers the car first; the grid covers the rest, as in grid = max(0, demand − solar).
 * Solar beyond the car's demand is not modelled by the original app.
 */
export function flowSplit(input: Pick<DecisionInputs, "solar" | "demand">) {
  const gridToCar = Math.max(0, input.demand - input.solar);
  const solarToCar = input.demand - gridToCar;
  const unusedSolar = Math.max(0, input.solar - input.demand);
  return { solarToCar, gridToCar, unusedSolar };
}
