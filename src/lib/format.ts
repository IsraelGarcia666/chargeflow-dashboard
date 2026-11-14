export function fmtClock(hour: number): string {
  const h = Math.floor(hour) % 24;
  const m = Math.floor((hour - Math.floor(hour)) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function fmtHour(h: number): string {
  return `${String(h % 24).padStart(2, "0")}:00`;
}

export function fmtDuration(hours: number): string {
  if (!Number.isFinite(hours)) return "—";
  if (hours <= 0) return "Done";
  const total = Math.round(hours * 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h > 0 ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m`;
}

export function fmtEuro(v: number, digits = 2): string {
  return `€${v.toFixed(digits)}`;
}

export function fmtKW(v: number): string {
  return v.toFixed(v >= 10 ? 1 : 2);
}

/** Groups consecutive hours into "22:00–02:00" style ranges. */
export function fmtHourRanges(hours: number[]): string {
  if (hours.length === 0) return "None";
  const sorted = [...hours].sort((a, b) => a - b);
  const ranges: [number, number][] = [];
  for (const h of sorted) {
    const last = ranges.at(-1);
    if (last && h === last[1] + 1) last[1] = h;
    else ranges.push([h, h]);
  }
  // Merge a range ending at 23 with one starting at 0 (wraps midnight).
  const head = ranges[0];
  const tail = ranges.at(-1);
  if (ranges.length > 1 && head && tail && head[0] === 0 && tail[1] === 23) {
    ranges.shift();
    tail[1] = head[1] + 24;
  }
  return ranges.map(([a, b]) => `${fmtHour(a)}–${fmtHour(b + 1)}`).join(", ");
}
