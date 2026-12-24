// CSV export and import. Column names match the MVP's Google Sheet tabs exactly,
// so a pilot farmer can download a tab as CSV and import it here.
import type { FarmRecord, RecordInput, RecordType } from '../../records/types';
import { validate } from '../../records/validate';

export const SYNC_COLUMNS = ['id', 'createdAt', 'updatedAt', 'deleted', 'deviceId', 'schemaVersion'] as const;

interface ColumnMap {
  tab: string; // MVP sheet tab name
  columns: string[]; // farmer-facing headers, in MVP order
  toRow(r: FarmRecord): (string | number)[];
  fromRow(row: Record<string, string>): Record<string, string>;
}

export const LOGS: Record<RecordType, ColumnMap> = {
  milk: {
    tab: 'MilkLog',
    columns: ['Date', 'Session', 'Liters', 'Notes'],
    toRow: (r) => (r.type === 'milk' ? [r.date, r.session, r.litres, r.notes] : []),
    fromRow: (x) => ({ date: x['Date'], session: x['Session'], litres: x['Liters'], notes: x['Notes'] }),
  },
  feed: {
    tab: 'FeedLog',
    columns: ['Date', 'Feed Type', 'Quantity', 'Cost', 'Notes'],
    toRow: (r) => (r.type === 'feed' ? [r.date, r.feedType, r.quantityKg, r.costKes, r.notes] : []),
    fromRow: (x) => ({ date: x['Date'], feedType: x['Feed Type'], quantityKg: x['Quantity'], costKes: x['Cost'], notes: x['Notes'] }),
  },
  animal: {
    tab: 'AnimalLog',
    columns: ['Date', 'Animal ID or Name', 'Event Type', 'Details', 'Cost or Revenue'],
    toRow: (r) => (r.type === 'animal' ? [r.date, r.animal, r.eventType, r.details, r.amountKes ?? ''] : []),
    fromRow: (x) => ({
      date: x['Date'],
      animal: x['Animal ID or Name'],
      eventType: x['Event Type'],
      details: x['Details'],
      amountKes: x['Cost or Revenue'] ?? '',
    }),
  },
  expense: {
    tab: 'ExpenseLog',
    columns: ['Date', 'Category', 'Description', 'Amount'],
    toRow: (r) => (r.type === 'expense' ? [r.date, r.category, r.description, r.amountKes] : []),
    fromRow: (x) => ({ date: x['Date'], category: x['Category'], description: x['Description'], amountKes: x['Amount'] }),
  },
};

function cell(v: string | number | boolean): string {
  const s = String(v);
  // Quote when needed; prefix formula-like text so spreadsheets don't run it.
  const safe = /^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s) ? `'${s}` : s;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCsv(type: RecordType, records: FarmRecord[]): string {
  const log = LOGS[type];
  const lines = [[...log.columns, ...SYNC_COLUMNS].map(cell).join(',')];
  for (const r of records) {
    if (r.type !== type) continue;
    lines.push([...log.toRow(r), r.id, r.createdAt, r.updatedAt, r.deleted, r.deviceId, r.schemaVersion].map(cell).join(','));
  }
  return lines.join('\r\n') + '\r\n';
}

/** Small RFC 4180 parser: handles quotes, escaped quotes, commas and newlines in fields. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      if (row.some((f) => f !== '')) rows.push(row);
      row = [];
      field = '';
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f !== '')) rows.push(row);
  return rows;
}

/** Works out which log a CSV holds from its header row. */
export function detectType(header: string[]): RecordType | null {
  const h = header.map((x) => x.trim());
  for (const [type, log] of Object.entries(LOGS) as [RecordType, ColumnMap][]) {
    if (log.columns.every((c) => h.includes(c))) return type;
  }
  return null;
}

export interface CsvImport {
  type: RecordType;
  inputs: { input: RecordInput; sync: Partial<Record<(typeof SYNC_COLUMNS)[number], string>> }[];
  skipped: number; // rows that failed validation
}

/** Reads a Shamba Zetu or MVP CSV. Rows without ids (MVP Sheets) get new ids when saved. */
export function fromCsv(text: string): CsvImport | null {
  const [header, ...rows] = parseCsv(text.replace(/^\uFEFF/, ''));
  if (!header) return null;
  const type = detectType(header);
  if (!type) return null;
  const out: CsvImport = { type, inputs: [], skipped: 0 };
  for (const values of rows) {
    const obj: Record<string, string> = {};
    header.forEach((h, i) => (obj[h.trim()] = (values[i] ?? '').trim()));
    try {
      const input = validate(type, LOGS[type].fromRow(obj));
      const sync: CsvImport['inputs'][number]['sync'] = {};
      for (const k of SYNC_COLUMNS) if (obj[k]) sync[k] = obj[k];
      out.inputs.push({ input, sync });
    } catch {
      out.skipped++;
    }
  }
  return out;
}
