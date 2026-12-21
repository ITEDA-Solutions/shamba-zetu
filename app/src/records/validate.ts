import {
  ANIMAL_EVENTS,
  EXPENSE_CATEGORIES,
  MILK_SESSIONS,
  type RecordInput,
} from './types';

export class ValidationError extends Error {
  constructor(public readonly key: string) {
    super(key);
  }
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function validDate(value: string): string {
  const s = String(value ?? '').trim();
  if (!DATE_RE.test(s)) throw new ValidationError('err.date');
  const d = new Date(`${s}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s) throw new ValidationError('err.date');
  return s;
}

export function validNumber(value: unknown, allowZero: boolean): number {
  if (value === '' || value === null || value === undefined) throw new ValidationError('err.number');
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || (!allowZero && n === 0)) throw new ValidationError('err.number');
  return Math.round(n * 100) / 100;
}

export function cleanText(value: unknown, max: number, required = false): string {
  const t = String(value ?? '').trim();
  if (t.length > max) throw new ValidationError('err.tooLong');
  if (required && !t) throw new ValidationError('err.required');
  return t;
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[]): T {
  if (!allowed.includes(value as T)) throw new ValidationError('err.choice');
  return value as T;
}

/** Turns raw form fields into a clean record, or throws a ValidationError with a message key. */
export function validate(type: RecordInput['type'], f: Record<string, string>): RecordInput {
  const date = validDate(f.date);
  switch (type) {
    case 'milk':
      return { type, date, session: oneOf(f.session, MILK_SESSIONS), litres: validNumber(f.litres, false), notes: cleanText(f.notes, 500) };
    case 'feed':
      return {
        type,
        date,
        feedType: cleanText(f.feedType, 100, true),
        quantityKg: validNumber(f.quantityKg, false),
        costKes: validNumber(f.costKes, true),
        notes: cleanText(f.notes, 500),
      };
    case 'animal':
      return {
        type,
        date,
        animal: cleanText(f.animal, 100, true),
        eventType: oneOf(f.eventType, ANIMAL_EVENTS),
        details: cleanText(f.details, 500),
        amountKes: f.amountKes === '' || f.amountKes === undefined ? null : validNumber(f.amountKes, true),
      };
    case 'expense':
      return {
        type,
        date,
        category: oneOf(f.category, EXPENSE_CATEGORIES),
        description: cleanText(f.description, 300, true),
        amountKes: validNumber(f.amountKes, true),
      };
  }
}
