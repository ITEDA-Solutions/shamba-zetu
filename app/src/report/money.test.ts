import { describe, expect, it } from 'vitest';
import { monthMoney, monthRange } from './money';
import type { AnimalRecord } from '../records/types';

const day = (milkLitres: number, feedCostKes: number, expenseKes: number) => ({ date: '2026-12-01', milkLitres, feedKg: 0, feedCostKes, expenseKes });
const animal = (eventType: AnimalRecord['eventType'], amountKes: number | null, deleted = false) =>
  ({ type: 'animal', eventType, amountKes, deleted }) as AnimalRecord;

describe('monthMoney', () => {
  it('estimates profit from milk, sales and costs', () => {
    const m = monthMoney([day(200, 3000, 500), day(110, 1650, 0)], [animal('Sale', 20000), animal('Vaccination', 300), animal('Illness', null)], 50);
    expect(m.litres).toBe(310);
    expect(m.milkIncome).toBe(15500);
    expect(m.sales).toBe(20000);
    expect(m.feed).toBe(4650);
    expect(m.other).toBe(800);
    expect(m.profit).toBe(30050);
  });
  it('shows no profit without a milk price, and skips deleted records', () => {
    const m = monthMoney([day(10, 100, 0)], [animal('Sale', 999, true)], null);
    expect(m.profit).toBeNull();
    expect(m.sales).toBe(0);
  });
});

describe('monthRange', () => {
  it('gives this month and last month', () => {
    expect(monthRange('2026-12-24')).toEqual({ from: '2026-12-01', to: '2026-12-31' });
    expect(monthRange('2026-03-10', -1)).toEqual({ from: '2026-02-01', to: '2026-02-28' });
    expect(monthRange('2026-01-05', -1)).toEqual({ from: '2025-12-01', to: '2025-12-31' });
  });
});
