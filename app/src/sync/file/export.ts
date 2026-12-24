import { allRecords, mergeRecords, setMeta } from '../../db/db';
import { SCHEMA_VERSION, type FarmRecord, type RecordType } from '../../records/types';
import { fromCsv, toCsv } from './csv';
import { cleanRecord, MAX_IMPORT_BYTES, validId, validStamp } from './clean';

const TYPES: RecordType[] = ['milk', 'feed', 'animal', 'expense'];

async function collect(): Promise<FarmRecord[]> {
  const all: FarmRecord[] = [];
  for await (const r of allRecords()) all.push(r);
  return all;
}

/** Shares the file through the phone's share menu when it can, otherwise downloads it. */
async function deliver(file: File): Promise<void> {
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: file.name });
      return;
    } catch {
      /* user closed the share sheet: fall back to download */
    }
  }
  const url = URL.createObjectURL(file);
  const a = Object.assign(document.createElement('a'), { href: url, download: file.name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export async function exportJson(): Promise<number> {
  const records = await collect();
  const body = JSON.stringify({ format: 'shamba-zetu', schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), records });
  await deliver(new File([body], `shamba-zetu-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' }));
  await setMeta('lastBackup', new Date().toISOString());
  return records.length;
}

export async function exportCsv(type: RecordType): Promise<void> {
  const records = await collect();
  await deliver(new File([toCsv(type, records)], `shamba-zetu-${type}.csv`, { type: 'text/csv' }));
}

export interface ImportResult {
  added: number;
  skipped: number;
}

/** Imports a Shamba Zetu JSON backup, or one CSV log (Shamba Zetu or MVP Sheet tab). */
export async function importFile(file: File): Promise<ImportResult> {
  if (file.size > MAX_IMPORT_BYTES) throw new Error('err.tooBig');
  const text = await file.text();
  if (file.name.toLowerCase().endsWith('.json')) {
    let data: { format?: string; records?: unknown[] };
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error('err.file');
    }
    if (data?.format !== 'shamba-zetu' || !Array.isArray(data.records)) throw new Error('err.file');
    // Every record is checked like a form entry; anything wrong is skipped, never stored.
    const valid = data.records.map((r) => cleanRecord(r)).filter((r): r is FarmRecord => r !== null);
    return { added: await mergeRecords(valid), skipped: data.records.length - valid.length };
  }
  const parsed = fromCsv(text);
  if (!parsed) throw new Error('err.file');
  const records: FarmRecord[] = [];
  let skipped = parsed.skipped;
  for (const [i, { input, sync }] of parsed.inputs.entries()) {
    // Sync fields from a file decide which copy wins a merge, so they must be well formed.
    if ((sync.id && !validId(sync.id)) || (sync.updatedAt && !validStamp(sync.updatedAt)) || (sync.createdAt && !validStamp(sync.createdAt))) {
      skipped++;
      continue;
    }
    // MVP Sheet rows have no ids: derive a stable one from the row, so importing
    // the same file twice changes nothing.
    const id = (sync.id && validId(sync.id)) || (await stableId(`${parsed.type}|${i}|${JSON.stringify(input)}`));
    const stamp = sync.updatedAt ?? `${input.date}T00:00:00.000Z`;
    records.push({
      ...input,
      id,
      createdAt: sync.createdAt ?? stamp,
      updatedAt: stamp,
      deleted: sync.deleted === 'true',
      deviceId: (sync.deviceId ?? 'import').slice(0, 64),
      schemaVersion: SCHEMA_VERSION,
    } as FarmRecord);
  }
  return { added: await mergeRecords(records), skipped };
}

/** UUID-shaped id from a SHA-256 of the text. */
async function stableId(text: string): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  const h = Array.from(hash.slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}

export { TYPES };
