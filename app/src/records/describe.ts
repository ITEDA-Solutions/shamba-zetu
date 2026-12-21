import { t } from '../i18n/i18n';
import { kes, num } from '../dashboard/format';
import type { FarmRecord } from './types';

/** One short line that tells a farmer which record this is, in their language. */
export function describe(r: FarmRecord): string {
  switch (r.type) {
    case 'milk':
      return `${t(`opt.${r.session}`)}: ${num(r.litres)} L`;
    case 'feed':
      return `${r.feedType}: ${num(r.quantityKg)} kg, ${kes(r.costKes)}`;
    case 'animal':
      return `${r.animal}: ${t(`opt.${r.eventType}`)}${r.amountKes !== null ? `, ${kes(r.amountKes)}` : ''}`;
    case 'expense':
      return `${t(`opt.${r.category}`)}: ${r.description}, ${kes(r.amountKes)}`;
  }
}
