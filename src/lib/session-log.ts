/**
 * USER-RECORDED CHARGING SESSIONS — pure helpers (no storage access here).
 * Only data the user entered is used; nothing is simulated or generated.
 * Separate from the original charging decision logic in charging.ts.
 */

export interface SessionEntry {
  id: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  /** Duration in minutes. */
  durationMin: number;
  /** Energy consumed (kWh). */
  kWh: number;
  /** Portion of the energy that came from solar (kWh). */
  solarKWh: number;
  /** Electricity cost paid (€). */
  cost: number;
}

export const CSV_HEADER = ["date", "duration_min", "energy_kwh", "solar_kwh", "cost_eur"] as const;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function validateEntry(e: Omit<SessionEntry, "id">): string | null {
  if (!DATE_RE.test(e.date) || Number.isNaN(Date.parse(e.date))) return "Enter a valid date.";
  if (!(e.durationMin > 0)) return "Duration must be above 0 minutes.";
  if (!(e.kWh > 0)) return "Energy must be above 0 kWh.";
  if (!(e.solarKWh >= 0)) return "Solar contribution can't be negative.";
  if (e.solarKWh > e.kWh) return "Solar contribution can't exceed the energy consumed.";
  if (!(e.cost >= 0)) return "Cost can't be negative.";
  return null;
}

export function sortEntries(entries: SessionEntry[]): SessionEntry[] {
  return [...entries].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

/** "2026-11" keys for every month that has at least one entry, newest first. */
export function monthsWithData(entries: SessionEntry[]): string[] {
  return [...new Set(entries.map((e) => e.date.slice(0, 7)))].sort().reverse();
}

export interface MonthStats {
  sessions: number;
  kWh: number;
  solarKWh: number;
  gridKWh: number;
  cost: number;
  /** Solar share of recorded energy (0–100). */
  solarPct: number;
  /** Average recorded cost per kWh consumed (€/kWh). */
  avgPerKWh: number;
  /**
   * Estimated solar savings: solar kWh valued at the average price paid per
   * grid kWh in the same month. Null when there is no grid energy to price it.
   */
  estSolarSavings: number | null;
}

export function monthStats(entries: SessionEntry[], month: string): MonthStats {
  const list = entries.filter((e) => e.date.startsWith(month));
  const kWh = list.reduce((s, e) => s + e.kWh, 0);
  const solarKWh = list.reduce((s, e) => s + e.solarKWh, 0);
  const cost = list.reduce((s, e) => s + e.cost, 0);
  const gridKWh = kWh - solarKWh;
  return {
    sessions: list.length,
    kWh,
    solarKWh,
    gridKWh,
    cost,
    solarPct: kWh > 0 ? (solarKWh / kWh) * 100 : 0,
    avgPerKWh: kWh > 0 ? cost / kWh : 0,
    estSolarSavings: gridKWh > 0 ? solarKWh * (cost / gridKWh) : null,
  };
}

export function toCSV(entries: SessionEntry[]): string {
  const rows = sortEntries(entries).map((e) =>
    [e.date, e.durationMin, e.kWh, e.solarKWh, e.cost].join(","),
  );
  return [CSV_HEADER.join(","), ...rows].join("\n");
}

export function toJSON(entries: SessionEntry[]): string {
  return JSON.stringify(
    sortEntries(entries).map(({ id: _id, ...rest }) => rest),
    null,
    2,
  );
}

type Raw = Omit<SessionEntry, "id">;

function fromRecord(r: Record<string, unknown>): Raw {
  const num = (...keys: string[]) => {
    for (const k of keys) if (r[k] !== undefined && r[k] !== "") return Number(r[k]);
    return Number.NaN;
  };
  return {
    date: String(r["date"] ?? "").trim(),
    durationMin: num("durationMin", "duration_min"),
    kWh: num("kWh", "energy_kwh"),
    solarKWh: num("solarKWh", "solar_kwh"),
    cost: num("cost", "cost_eur"),
  };
}

export interface ParseResult {
  entries: Raw[];
  errors: string[];
}

/** Parses an exported JSON or CSV file. Invalid rows are reported, not imported. */
export function parseImport(text: string): ParseResult {
  const trimmed = text.trim();
  const records: Record<string, unknown>[] = [];
  const errors: string[] = [];

  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    try {
      const data: unknown = JSON.parse(trimmed);
      const arr = Array.isArray(data) ? data : [data];
      for (const item of arr) {
        if (item && typeof item === "object") records.push(item as Record<string, unknown>);
      }
    } catch {
      return { entries: [], errors: ["The file isn't valid JSON."] };
    }
  } else {
    const lines = trimmed.split(/\r?\n/).filter((l) => l.trim() !== "");
    const header = (lines.shift() ?? "").split(",").map((h) => h.trim().toLowerCase());
    const missing = CSV_HEADER.filter((h) => !header.includes(h));
    if (missing.length > 0) {
      return { entries: [], errors: [`CSV is missing columns: ${missing.join(", ")}.`] };
    }
    for (const line of lines) {
      const cells = line.split(",");
      records.push(Object.fromEntries(header.map((h, i) => [h, cells[i]?.trim() ?? ""])));
    }
  }

  const entries: Raw[] = [];
  records.forEach((r, i) => {
    const e = fromRecord(r);
    const err = validateEntry(e);
    if (err) errors.push(`Row ${i + 1}: ${err}`);
    else entries.push(e);
  });
  return { entries, errors };
}
