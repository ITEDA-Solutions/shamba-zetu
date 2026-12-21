import { describe, expect, it } from 'vitest';
import { validate, validDate, ValidationError } from './validate';
import { summarise, addDays } from '../db/summary';

describe('validate', () => {
  it('rejects impossible dates', () => {
    expect(() => validDate('2026-02-30')).toThrow(ValidationError);
    expect(validDate('2026-02-28')).toBe('2026-02-28');
  });
  it('requires positive litres', () => {
    expect(() => validate('milk', { date: '2026-12-20', session: 'Morning', litres: '0', notes: '' })).toThrow();
  });
  it('keeps animal amount optional', () => {
    const r = validate('animal', { date: '2026-12-20', animal: 'Neema', eventType: 'Vaccination', details: '', amountKes: '' });
    expect(r).toMatchObject({ amountKes: null });
  });
});

describe('summary', () => {
  it('ignores deleted records and other days', () => {
    const base = { id: 'x', createdAt: '', updatedAt: '', deviceId: 'd', schemaVersion: 1 };
    const s = summarise('2026-12-20', [
      { ...base, type: 'milk', date: '2026-12-20', session: 'Morning', litres: 5, notes: '', deleted: false },
      { ...base, type: 'milk', date: '2026-12-20', session: 'Evening', litres: 4, notes: '', deleted: true },
      { ...base, type: 'expense', date: '2026-12-19', category: 'Vet', description: 'x', amountKes: 900, deleted: false },
    ]);
    expect(s).toMatchObject({ milkLitres: 5, expenseKes: 0 });
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
});
