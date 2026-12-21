import { describe, expect, it } from 'vitest';
import { detectType, fromCsv, parseCsv, toCsv } from './csv';
import type { FarmRecord } from '../../records/types';

const milk: FarmRecord = {
  type: 'milk',
  id: '11111111-1111-1111-1111-111111111111',
  date: '2026-12-20',
  session: 'Morning',
  litres: 7.5,
  notes: 'cow "Neema", calm',
  createdAt: '2026-12-20T05:00:00.000Z',
  updatedAt: '2026-12-20T05:00:00.000Z',
  deleted: false,
  deviceId: 'd1',
  schemaVersion: 1,
};

describe('csv', () => {
  it('round-trips a record with quotes and commas', () => {
    const csv = toCsv('milk', [milk]);
    const parsed = fromCsv(csv)!;
    expect(parsed.type).toBe('milk');
    expect(parsed.skipped).toBe(0);
    expect(parsed.inputs[0].input).toMatchObject({ date: '2026-12-20', session: 'Morning', litres: 7.5, notes: 'cow "Neema", calm' });
    expect(parsed.inputs[0].sync.id).toBe(milk.id);
  });

  it('reads an MVP Google Sheet tab exported as CSV', () => {
    const mvp = 'Date,Feed Type,Quantity,Cost,Notes\r\n2026-12-01,Dairy meal,70,3500,\r\n2026-12-02,,5,0,missing type\r\n';
    const parsed = fromCsv(mvp)!;
    expect(parsed.type).toBe('feed');
    expect(parsed.inputs).toHaveLength(1);
    expect(parsed.skipped).toBe(1);
  });

  it('guards spreadsheet formulas in text cells', () => {
    const csv = toCsv('milk', [{ ...milk, notes: '=HYPERLINK("x")' }]);
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
  });

  it('parses newlines inside quotes and detects logs', () => {
    expect(parseCsv('a,"b\nc"\r\n1,2')).toEqual([['a', 'b\nc'], ['1', '2']]);
    expect(detectType(['Date', 'Category', 'Description', 'Amount'])).toBe('expense');
    expect(detectType(['Nope'])).toBeNull();
  });
});
