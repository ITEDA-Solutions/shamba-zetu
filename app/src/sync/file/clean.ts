// Checks every record that comes in from a file before it touches the phone's storage.
// A backup or CSV can come from anywhere (a forwarded WhatsApp file, an edited spreadsheet),
// so nothing in it is trusted: fields go through the same validation as the forms, and the
// sync fields that decide which copy wins a merge are checked too.
import { validate } from '../../records/validate';
import { SCHEMA_VERSION, type FarmRecord, type RecordType } from '../../records/types';

const TYPES: RecordType[] = ['milk', 'feed', 'animal', 'expense'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;
const DAY = 86_400_000;

/** Largest file the app will read: far more than years of records, small enough for a 2 GB phone. */
export const MAX_IMPORT_BYTES = 20 * 1024 * 1024;

/** A valid UTC timestamp no later than a day from now (a far-future time would win every merge). */
export function validStamp(v: unknown, now = Date.now()): string | null {
  if (typeof v !== 'string' || !ISO.test(v)) return null;
  const t = Date.parse(v);
  return Number.isFinite(t) && t <= now + DAY ? v : null;
}

export function validId(v: unknown): string | null {
  return typeof v === 'string' && UUID.test(v) ? v.toLowerCase() : null;
}

/** The record's own fields as the strings a form would send, so validate() can check them. */
function fields(r: Record<string, unknown>): Record<string, string> {
  const s = (v: unknown) => (v === null || v === undefined ? '' : String(v));
  const out: Record<string, string> = {};
  for (const k of ['date', 'session', 'litres', 'notes', 'feedType', 'quantityKg', 'costKes', 'animal', 'eventType', 'details', 'amountKes', 'category', 'description']) out[k] = s(r[k]);
  return out;
}

/** A clean copy of one record from a JSON backup, or null if any part of it is wrong. */
export function cleanRecord(raw: unknown, now = Date.now()): FarmRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (!TYPES.includes(r.type as RecordType)) return null;
  const id = validId(r.id);
  const updatedAt = validStamp(r.updatedAt, now);
  const createdAt = validStamp(r.createdAt, now) ?? updatedAt;
  if (!id || !updatedAt || !createdAt) return null;
  let input;
  try {
    input = validate(r.type as RecordType, fields(r));
  } catch {
    return null;
  }
  return {
    ...input,
    id,
    createdAt,
    updatedAt,
    deleted: r.deleted === true,
    deviceId: typeof r.deviceId === 'string' ? r.deviceId.slice(0, 64) : 'import',
    schemaVersion: SCHEMA_VERSION,
  } as FarmRecord;
}
