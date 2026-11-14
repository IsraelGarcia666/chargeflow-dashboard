/** Static demo data for the energy cockpit (no backend — static deployment). */

export type TariffTier = "low" | "mid" | "high";

/** Hourly grid price in € per kWh, index = hour of day. */
export const HOURLY_PRICES: number[] = Array.from({ length: 24 }, (_, h) => {
  if (h < 6 || h >= 22) return 0.11;
  if (h >= 17 && h < 21) return 0.38;
  return 0.24;
});

export function tierFor(price: number): TariffTier {
  if (price <= 0.15) return "low";
  if (price >= 0.3) return "high";
  return "mid";
}

/** Solar production (kW) for a fractional hour of day — simple daylight bell curve. */
export function solarAt(hour: number, peakKW = 7.4): number {
  if (hour < 6 || hour > 20) return 0;
  const x = (hour - 6) / 14;
  return Math.max(0, peakKW * Math.sin(Math.PI * x) ** 1.6);
}

/** Household load (kW) for a fractional hour of day. */
export function homeLoadAt(hour: number): number {
  const base = 0.55;
  const morning = 1.4 * Math.exp(-((hour - 7.5) ** 2) / 1.2);
  const evening = 2.2 * Math.exp(-((hour - 19) ** 2) / 2.5);
  const noon = 0.6 * Math.exp(-((hour - 12.5) ** 2) / 1.5);
  return base + morning + evening + noon;
}

export interface SessionRecord {
  id: string;
  date: string;
  start: string;
  durationMin: number;
  kWh: number;
  solarPct: number;
  cost: number;
  mode: "Solar" | "Smart" | "Boost";
}

export const SESSION_HISTORY: SessionRecord[] = [
  { id: "s1", date: "Nov 13", start: "23:00", durationMin: 312, kWh: 41.2, solarPct: 0, cost: 4.53, mode: "Smart" },
  { id: "s2", date: "Nov 12", start: "11:20", durationMin: 205, kWh: 18.6, solarPct: 94, cost: 0.27, mode: "Solar" },
  { id: "s3", date: "Nov 10", start: "18:05", durationMin: 48, kWh: 8.9, solarPct: 12, cost: 2.98, mode: "Boost" },
  { id: "s4", date: "Nov 09", start: "00:15", durationMin: 268, kWh: 35.4, solarPct: 0, cost: 3.89, mode: "Smart" },
  { id: "s5", date: "Nov 07", start: "10:40", durationMin: 240, kWh: 22.1, solarPct: 88, cost: 0.64, mode: "Solar" },
];

export const MONTH_SUMMARY = {
  kWh: 312.4,
  cost: 28.7,
  solarPct: 41,
  savedVsPeak: 89.9,
};
