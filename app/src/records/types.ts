// Record types for Shamba Zetu. Field names mirror the open JSON Schemas in /schema.
// Farmer-facing columns match the MVP's Google Sheet tabs so pilot data can be imported.

export const SCHEMA_VERSION = 1;

export type RecordType = 'milk' | 'feed' | 'animal' | 'expense';

export const MILK_SESSIONS = ['Morning', 'Afternoon', 'Evening'] as const;
export const ANIMAL_EVENTS = ['Birth', 'Death', 'Sale', 'Purchase', 'Illness', 'Vaccination'] as const;
export const EXPENSE_CATEGORIES = ['Vet', 'Labor', 'Transport', 'Utilities', 'Other'] as const;

/** Fields every record carries so copies on a phone, a Sheet or a file merge cleanly. */
export interface SyncFields {
  id: string; // UUID made on the device
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp; newest wins when two copies differ
  deleted: boolean; // soft delete so deletions sync too
  deviceId: string;
  schemaVersion: number;
}

export interface MilkRecord extends SyncFields {
  type: 'milk';
  date: string; // YYYY-MM-DD
  session: (typeof MILK_SESSIONS)[number];
  litres: number;
  notes: string;
}

export interface FeedRecord extends SyncFields {
  type: 'feed';
  date: string;
  feedType: string;
  quantityKg: number;
  costKes: number;
  notes: string;
}

export interface AnimalRecord extends SyncFields {
  type: 'animal';
  date: string;
  animal: string;
  eventType: (typeof ANIMAL_EVENTS)[number];
  details: string;
  amountKes: number | null;
}

export interface ExpenseRecord extends SyncFields {
  type: 'expense';
  date: string;
  category: (typeof EXPENSE_CATEGORIES)[number];
  description: string;
  amountKes: number;
}

export type FarmRecord = MilkRecord | FeedRecord | AnimalRecord | ExpenseRecord;

/** The record without its sync fields: what a form produces. */
export type RecordInput =
  | Omit<MilkRecord, keyof SyncFields>
  | Omit<FeedRecord, keyof SyncFields>
  | Omit<AnimalRecord, keyof SyncFields>
  | Omit<ExpenseRecord, keyof SyncFields>;

/** One small row per day, kept up to date on save so the dashboard never scans history. */
export interface DailySummary {
  date: string;
  milkLitres: number;
  feedKg: number;
  feedCostKes: number;
  expenseKes: number;
}
