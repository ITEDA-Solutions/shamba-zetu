import { getMeta, setMeta } from '../db/db';

/** Farm settings kept in the meta store. None of them change the record format. */
export interface Settings {
  farm: string; // farm name shown in the top bar
  milkPrice: number | null; // KES per litre, for the Report's profit estimate
  bagKg: number; // kg in one bag of feed, for the Bag button
  onboarded: boolean;
  countConsent: boolean | null; // null: not asked yet
}

export const DEFAULT_BAG_KG = 70;

export async function loadSettings(): Promise<Settings> {
  const [farm, milkPrice, bagKg, onboarded, countConsent] = await Promise.all([
    getMeta<string>('farm'),
    getMeta<number>('milkPrice'),
    getMeta<number>('bagKg'),
    getMeta<boolean>('onboarded'),
    getMeta<boolean>('countConsent'),
  ]);
  return {
    farm: farm ?? '',
    milkPrice: typeof milkPrice === 'number' && milkPrice > 0 ? milkPrice : null,
    bagKg: typeof bagKg === 'number' && bagKg > 0 ? bagKg : DEFAULT_BAG_KG,
    onboarded: onboarded === true,
    countConsent: typeof countConsent === 'boolean' ? countConsent : null,
  };
}

export async function saveSetting<K extends keyof Settings>(key: K, value: Settings[K]): Promise<void> {
  await setMeta(key, value);
}

/** Reads a positive price or size typed by the farmer; empty or invalid gives null. */
export function positive(value: string): number | null {
  const n = Number(String(value).replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
}
