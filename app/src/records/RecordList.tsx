import { useEffect, useState } from 'preact/hooks';
import { t } from '../i18n/i18n';
import { deleteRecord, recordsBetween } from '../db/db';
import { addDays, localDate } from '../db/summary';
import { describe } from './describe';
import type { FarmRecord, RecordType } from './types';

const TYPES: RecordType[] = ['milk', 'feed', 'animal', 'expense'];

/**
 * The last 60 days of one log, newest first, so a farmer can check what they
 * saved and remove a mistake. Reads at most 100 rows through the type+date index.
 */
export function RecordList({ onBack }: { onBack: () => void }) {
  const [type, setType] = useState<RecordType>('milk');
  const [rows, setRows] = useState<FarmRecord[] | null>(null);
  const [armed, setArmed] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const load = (ty: RecordType) => {
    const today = localDate();
    recordsBetween(ty, addDays(today, -59), today, 100).then(setRows);
  };
  useEffect(() => load(type), [type]);

  // Two taps to delete: no pop-up dialogs, and no lost record from one slip of the thumb.
  const remove = async (id: string) => {
    if (armed !== id) {
      setArmed(id);
      return;
    }
    await deleteRecord(id);
    setArmed(null);
    setMsg(t('list.deleted'));
    load(type);
  };

  return (
    <section class="panel">
      <h2>{t('list.title')}</h2>
      <label for="list-type">{t('list.show')}</label>
      <select id="list-type" value={type} onChange={(e) => (setMsg(null), setArmed(null), setType((e.target as HTMLSelectElement).value as RecordType))}>
        {TYPES.map((ty) => (
          <option value={ty}>{t(`title.${ty}`)}</option>
        ))}
      </select>
      <p class="muted">{t('list.hint')}</p>
      {msg && (
        <p class="ok" role="status">
          {msg}
        </p>
      )}
      {rows && rows.length === 0 && <p class="muted">{t('list.none')}</p>}
      {rows && rows.length > 0 && (
        <ul class="records">
          {rows.map((r) => (
            <li key={r.id}>
              <span>
                <small>{r.date}</small>
                {describe(r)}
              </span>
              <button class={armed === r.id ? 'danger' : 'secondary'} onClick={() => remove(r.id)}>
                {armed === r.id ? t('list.confirm') : t('list.delete')}
              </button>
            </li>
          ))}
        </ul>
      )}
      <button class="secondary" onClick={onBack}>
        {t('action.back')}
      </button>
    </section>
  );
}
