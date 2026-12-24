import { describe, expect, it } from 'vitest';
import { eventsToSend, isoWeek, type CountState } from './logic';

const base: CountState = { configured: true, consent: true, standalone: true, installSent: false, lastActiveWeek: undefined };

describe('isoWeek', () => {
  it('follows ISO week numbering', () => {
    expect(isoWeek(new Date(2026, 11, 24))).toBe('2026-W52');
    expect(isoWeek(new Date(2027, 0, 1))).toBe('2026-W53');
    expect(isoWeek(new Date(2027, 0, 4))).toBe('2027-W01');
  });
});

describe('eventsToSend', () => {
  it('sends nothing without a yes', () => {
    expect(eventsToSend({ ...base, consent: null }, '0.3.0', '2026-W52')).toEqual([]);
    expect(eventsToSend({ ...base, consent: false }, '0.3.0', '2026-W52')).toEqual([]);
  });
  it('sends nothing when no receiver is set', () => {
    expect(eventsToSend({ ...base, configured: false }, '0.3.0', '2026-W52')).toEqual([]);
  });
  it('counts an install once, only from the home-screen icon', () => {
    expect(eventsToSend(base, '0.3.0', '2026-W52').map((e) => e.e)).toEqual(['install', 'active']);
    expect(eventsToSend({ ...base, standalone: false }, '0.3.0', '2026-W52').map((e) => e.e)).toEqual(['active']);
    expect(eventsToSend({ ...base, installSent: true, lastActiveWeek: '2026-W52' }, '0.3.0', '2026-W52')).toEqual([]);
  });
  it('carries no id, only the event, version and week', () => {
    expect(eventsToSend({ ...base, installSent: true }, '0.3.0', '2026-W52')).toEqual([{ e: 'active', v: '0.3.0', w: '2026-W52' }]);
  });
});
