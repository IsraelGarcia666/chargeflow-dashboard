import { describe, expect, it } from "vitest";

import { monthStats, parseImport, toCSV, type SessionEntry } from "./session-log";

const entries: SessionEntry[] = [
  { id: "a", date: "2026-11-02", durationMin: 120, kWh: 10, solarKWh: 4, cost: 0.9 },
  { id: "b", date: "2026-11-10", durationMin: 60, kWh: 5, solarKWh: 0, cost: 0.6 },
  { id: "c", date: "2026-10-30", durationMin: 60, kWh: 3, solarKWh: 3, cost: 0 },
];

describe("session log", () => {
  it("monthly totals use only recorded entries of that month", () => {
    const s = monthStats(entries, "2026-11");
    expect(s.sessions).toBe(2);
    expect(s.kWh).toBe(15);
    expect(s.cost).toBeCloseTo(1.5, 10);
    expect(s.solarPct).toBeCloseTo(26.6667, 3);
    // 4 kWh solar × (1.5 € / 11 grid kWh)
    expect(s.estSolarSavings).toBeCloseTo((4 * 1.5) / 11, 10);
  });

  it("no savings estimate when there is no grid energy to price it", () => {
    expect(monthStats(entries, "2026-10").estSolarSavings).toBeNull();
  });

  it("CSV export round-trips through import", () => {
    const parsed = parseImport(toCSV(entries));
    expect(parsed.errors).toEqual([]);
    expect(parsed.entries).toHaveLength(3);
  });

  it("rejects rows where solar exceeds energy", () => {
    const r = parseImport('[{"date":"2026-11-01","durationMin":10,"kWh":1,"solarKWh":2,"cost":0}]');
    expect(r.entries).toHaveLength(0);
    expect(r.errors).toHaveLength(1);
  });
});
