import { describe as group, expect, it } from 'vitest';

// i18n reads localStorage and navigator at load; give it what a browser would.
(globalThis as any).localStorage = { getItem: () => 'en', setItem: () => {} };
(globalThis as any).document = { documentElement: {} };

const { describe } = await import('./describe');
const base = { id: 'x', createdAt: '', updatedAt: '', deleted: false, deviceId: 'd', schemaVersion: 1, date: '2026-12-21' };

group('describe', () => {
  it('names the milking session and litres', () => {
    expect(describe({ ...base, type: 'milk', session: 'Morning', litres: 6.5, notes: '' })).toBe('Morning: 6.5 L');
  });
  it('leaves out an empty animal amount', () => {
    expect(describe({ ...base, type: 'animal', animal: 'Kaki', eventType: 'Vaccination', details: '', amountKes: null })).toBe('Kaki: Vaccination');
  });
  it('shows an expense with its amount', () => {
    expect(describe({ ...base, type: 'expense', category: 'Vet', description: 'Deworming', amountKes: 800 })).toMatch(/^Vet: Deworming, KES 800$/);
  });
});
