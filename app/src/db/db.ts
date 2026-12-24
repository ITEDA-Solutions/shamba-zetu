import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import { SCHEMA_VERSION, type DailySummary, type FarmRecord, type RecordInput, type RecordType } from '../records/types';
import { summarise } from './summary';

interface ShambaDB extends DBSchema {
  records: {
    key: string;
    value: FarmRecord;
    indexes: { by_type_date: [RecordType, string]; by_date: string };
  };
  daily: { key: string; value: DailySummary };
  meta: { key: string; value: unknown };
}

/** UUID v4. Falls back to getRandomValues on older phone browsers without randomUUID. */
export function uuid(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

let dbPromise: Promise<IDBPDatabase<ShambaDB>> | null = null;

export function db(): Promise<IDBPDatabase<ShambaDB>> {
  dbPromise ??= openDB<ShambaDB>('shamba-zetu', 1, {
    upgrade(d) {
      const records = d.createObjectStore('records', { keyPath: 'id' });
      records.createIndex('by_type_date', ['type', 'date']);
      records.createIndex('by_date', 'date');
      d.createObjectStore('daily', { keyPath: 'date' });
      d.createObjectStore('meta');
    },
  });
  return dbPromise;
}

export async function getMeta<T>(key: string): Promise<T | undefined> {
  return (await (await db()).get('meta', key)) as T | undefined;
}

export async function setMeta(key: string, value: unknown): Promise<void> {
  await (await db()).put('meta', value, key);
}

async function deviceId(): Promise<string> {
  let id = await getMeta<string>('deviceId');
  if (!id) {
    id = uuid();
    await setMeta('deviceId', id);
  }
  return id;
}

/** Recomputes one day's summary from that day's records only. */
async function refreshDay(date: string): Promise<void> {
  const d = await db();
  const rows = await d.getAllFromIndex('records', 'by_date', date);
  await d.put('daily', summarise(date, rows));
}

/** Saves a new record, then updates that day's summary. */
export async function addRecord(input: RecordInput): Promise<FarmRecord> {
  const now = new Date().toISOString();
  const record = {
    ...input,
    id: uuid(),
    createdAt: now,
    updatedAt: now,
    deleted: false,
    deviceId: await deviceId(),
    schemaVersion: SCHEMA_VERSION,
  } as FarmRecord;
  await (await db()).put('records', record);
  await refreshDay(record.date);
  await askToPersist();
  return record;
}

/** Changes a saved record in place: same id, newer updatedAt. Returns the record as it was before. */
export async function updateRecord(id: string, input: RecordInput): Promise<FarmRecord | undefined> {
  const d = await db();
  const before = await d.get('records', id);
  if (!before) return undefined;
  await d.put('records', { ...before, ...input, updatedAt: new Date().toISOString() } as FarmRecord);
  await refreshDay(input.date);
  if (before.date !== input.date) await refreshDay(before.date);
  return before;
}

/** Puts an earlier copy of a record back (undo of a change), stamped as the newest version. */
export async function restoreRecord(before: FarmRecord): Promise<void> {
  const d = await db();
  const now = await d.get('records', before.id);
  await d.put('records', { ...before, updatedAt: new Date().toISOString() });
  await refreshDay(before.date);
  if (now && now.date !== before.date) await refreshDay(now.date);
}

/** Soft-deletes a record so the deletion can travel to backups too. */
export async function deleteRecord(id: string): Promise<void> {
  const d = await db();
  const r = await d.get('records', id);
  if (!r) return;
  await d.put('records', { ...r, deleted: true, updatedAt: new Date().toISOString() });
  await refreshDay(r.date);
}

/** Merges records from a backup or file: newest updatedAt wins per id. Returns how many changed. */
export async function mergeRecords(incoming: FarmRecord[]): Promise<number> {
  const d = await db();
  const touched = new Set<string>();
  let changed = 0;
  for (const r of incoming) {
    const tx = d.transaction('records', 'readwrite');
    const current = await tx.store.get(r.id);
    if (!current || current.updatedAt < r.updatedAt) {
      await tx.store.put(r);
      touched.add(r.date);
      if (current) touched.add(current.date);
      changed++;
    }
    await tx.done;
  }
  for (const date of touched) await refreshDay(date);
  return changed;
}

/** Records of one type between two dates (inclusive), newest first, skipping deleted ones. */
export async function recordsBetween(type: RecordType, from: string, to: string, limit = 200): Promise<FarmRecord[]> {
  const d = await db();
  const range = IDBKeyRange.bound([type, from], [type, to]);
  const out: FarmRecord[] = [];
  let cursor = await d.transaction('records').store.index('by_type_date').openCursor(range, 'prev');
  while (cursor && out.length < limit) {
    if (!cursor.value.deleted) out.push(cursor.value);
    cursor = await cursor.continue();
  }
  return out;
}

export async function summariesBetween(from: string, to: string): Promise<DailySummary[]> {
  return (await db()).getAll('daily', IDBKeyRange.bound(from, to));
}

/** Every record, for export. Streams with a cursor so memory stays flat on big farms. */
export async function* allRecords(): AsyncGenerator<FarmRecord> {
  const d = await db();
  let cursor = await d.transaction('records').store.openCursor();
  while (cursor) {
    yield cursor.value;
    cursor = await cursor.continue();
  }
}

/** Asks the browser to keep our data even when the phone runs low on space. Asked once. */
async function askToPersist(): Promise<void> {
  if (!navigator.storage?.persist) return;
  if (await getMeta<boolean>('persistAsked')) return;
  await setMeta('persistAsked', true);
  await navigator.storage.persist();
}
