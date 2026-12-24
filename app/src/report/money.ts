import type { AnimalRecord, DailySummary } from '../records/types';

export interface MonthMoney {
  litres: number;
  milkIncome: number | null; // null without a milk price
  sales: number;
  feed: number;
  other: number;
  profit: number | null;
}

/**
 * Estimated profit for a month: milk litres times the farmer's price, plus animal
 * sales, minus feed, expenses and other animal costs. An estimate, so the screen says so.
 */
export function monthMoney(days: DailySummary[], animals: AnimalRecord[], milkPrice: number | null): MonthMoney {
  let litres = 0;
  let feed = 0;
  let other = 0;
  for (const d of days) {
    litres += d.milkLitres;
    feed += d.feedCostKes;
    other += d.expenseKes;
  }
  let sales = 0;
  for (const a of animals) {
    if (a.deleted || a.amountKes === null) continue;
    if (a.eventType === 'Sale') sales += a.amountKes;
    else other += a.amountKes;
  }
  const milkIncome = milkPrice === null ? null : Math.round(litres * milkPrice * 100) / 100;
  const profit = milkIncome === null ? null : Math.round((milkIncome + sales - feed - other) * 100) / 100;
  return { litres, milkIncome, sales, feed, other, profit };
}

/** First and last day (YYYY-MM-DD) of the month that holds `date`, shifted by `offset` months. */
export function monthRange(date: string, offset = 0): { from: string; to: string } {
  const [y, m] = date.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1 + offset, 1));
  const last = new Date(Date.UTC(y, m + offset, 0));
  return { from: first.toISOString().slice(0, 10), to: last.toISOString().slice(0, 10) };
}
