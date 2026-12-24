import { describe, expect, it } from 'vitest';
import { cleanRecord, validStamp } from './clean';

const now = Date.parse('2026-12-24T12:00:00Z');
const good = {
  type: 'milk', date: '2026-12-20', session: 'Morning', litres: 6.5, notes: 'ok',
  id: '3f2b1c4d-0000-4000-8000-000000000001', createdAt: '2026-12-20T06:00:00.000Z', updatedAt: '2026-12-20T06:00:00.000Z',
  deleted: false, deviceId: 'abc', schemaVersion: 1,
};

describe('cleanRecord', () => {
  it('keeps a good record', () => {
    expect(cleanRecord(good, now)).toMatchObject({ litres: 6.5, session: 'Morning', deleted: false });
  });
  it('rejects bad field values that the forms would reject', () => {
    expect(cleanRecord({ ...good, litres: 'lots' }, now)).toBeNull();
    expect(cleanRecord({ ...good, session: 'Midnight' }, now)).toBeNull();
    expect(cleanRecord({ ...good, notes: 'x'.repeat(501) }, now)).toBeNull();
    expect(cleanRecord({ ...good, type: 'payment' }, now)).toBeNull();
  });
  it('rejects ids and times that could take over merges', () => {
    expect(cleanRecord({ ...good, id: '../../x' }, now)).toBeNull();
    expect(cleanRecord({ ...good, updatedAt: '9999-12-31T00:00:00.000Z' }, now)).toBeNull();
    expect(cleanRecord({ ...good, updatedAt: 'yesterday' }, now)).toBeNull();
  });
  it('drops fields the record format does not have', () => {
    const r = cleanRecord({ ...good, extra: '<script>', deleted: 'yes' }, now) as unknown as Record<string, unknown>;
    expect(r.extra).toBeUndefined();
    expect(r.deleted).toBe(false);
  });
});

describe('validStamp', () => {
  it('accepts a UTC time up to a day ahead', () => {
    expect(validStamp('2026-12-25T06:00:00Z', now)).toBe('2026-12-25T06:00:00Z');
    expect(validStamp('2026-12-26T13:00:00Z', now)).toBeNull();
  });
});
