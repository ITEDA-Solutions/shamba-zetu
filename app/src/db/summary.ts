import type { DailySummary, FarmRecord } from '../records/types';

/** Pure: totals for one day from that day's records. Deleted records count for nothing. */
export function summarise(date: string, rows: FarmRecord[]): DailySummary {
  const s: DailySummary = { date, milkLitres: 0, feedKg: 0, feedCostKes: 0, expenseKes: 0 };
  for (const r of rows) {
    if (r.deleted || r.date !== date) continue;
    if (r.type === 'milk') s.milkLitres += r.litres;
    else if (r.type === 'feed') {
      s.feedKg += r.quantityKg;
      s.feedCostKes += r.costKes;
    } else if (r.type === 'expense') s.expenseKes += r.amountKes;
  }
  return s;
}

/** Local calendar date as YYYY-MM-DD (not UTC, so late-evening milking lands on the right day). */
export function localDate(d = new Date()): string {
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
