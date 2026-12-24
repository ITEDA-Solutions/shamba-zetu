import { describe, expect, it } from 'vitest';
import { daysSince, nextSession, weekChange } from './logic';

describe('nextSession', () => {
  it('offers the morning milking before 3 pm until it is saved', () => {
    expect(nextSession(6, new Set())).toBe('Morning');
    expect(nextSession(9, new Set(['Morning']))).toBe('Evening');
  });
  it('offers the evening milking after 3 pm', () => {
    expect(nextSession(18, new Set(['Morning']))).toBe('Evening');
    expect(nextSession(18, new Set())).toBe('Evening');
  });
  it('falls back to a missed morning once evening is in', () => {
    expect(nextSession(19, new Set(['Evening']))).toBe('Morning');
  });
  it('goes by the clock when both are saved', () => {
    expect(nextSession(13, new Set(['Morning', 'Evening']))).toBe('Afternoon');
  });
});

describe('weekChange', () => {
  it('rounds the percent change', () => expect(weekChange(84, 79)).toBe(6));
  it('has no change to show without last week', () => expect(weekChange(10, 0)).toBeNull());
});

describe('daysSince', () => {
  it('counts whole days', () => expect(daysSince('2026-12-15T08:00:00Z', new Date('2026-12-24T09:00:00Z'))).toBe(9));
  it('is null when never done', () => expect(daysSince(undefined)).toBeNull());
});
