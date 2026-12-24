import { useEffect, useState } from 'preact/hooks';
import { t } from '../i18n/i18n';
import { deleteRecord, recordsBetween } from '../db/db';
import { addDays, localDate } from '../db/summary';
import { Chips } from '../ui/Chips';
import { describe } from './describe';
import type { FarmRecord, RecordType } from './types';

const TYPES: RecordType[] = ['milk', 'feed', 'animal', 'expense'];
type Filter = 'all' | RecordType;

/**
 * The last 60 days of every log in one list, newest day first. Tap a record to change it;
 * deleting takes two taps. Reads at most 100 rows of each log through the type+date index.
 */
export function RecordList({ onEdit }: { onEdit: (r: FarmRecord) => void }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [rows, setRows] = useState<FarmRecord[] | null>(null);
  const [armed, setArmed] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const today = localDate();

  const load = async (f: Filter) => {
    const from = addDays(today, -59);
    const lists = await Promise.all((f === 'all' ? TYPES : [f]).map((ty) => recordsBetween(ty, from, today, 100)));
    setRows(lists.flat().sort((a, b) => (a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date))));
  };
  useEffect(() => {
    load(filter);
  }, [filter]);

  const remove = async (id: string) => {
    if (armed !== id) return setArmed(id);
    await deleteRecord(id);
    setArmed(null);
    setMsg(t('list.deleted'));
    load(filter);
  };

  const groups: { day: string; rows: FarmRecord[] }[] = [];
  for (const r of rows ?? []) {
    const last = groups[groups.length - 1];
    if (last && last.day === r.date) last.rows.push(r);
    else groups.push({ day: r.date, rows: [r] });
  }
  const dayName = (d: string) => (d === today ? t('form.today') : d === addDays(today, -1) ? t('form.yesterday') : d);

  return (
    <>
      <h2>{t('list.title')}</h2>
      <Chips
        layout="scroll"
        round
        options={['all', ...TYPES] as Filter[]}
        value={filter}
        onPick={(f) => (setMsg(null), setArmed(null), setFilter(f))}
        text={(f) => (f === 'all' ? t('list.all') : t(`title.${f}`))}
      />
      {msg && (
        <p class="ok" role="status">
          {msg}
        </p>
      )}
      {rows && rows.length === 0 && <p class="muted">{t('list.none')}</p>}
      {groups.map((g) => (
        <div key={g.day}>
          <p class="day">{dayName(g.day)}</p>
          <div class="card flush" style="margin-top: 6px">
            {g.rows.map((r) => (
              <div class="rec" key={r.id}>
                <span class={`bar c-${r.type}`} />
                <button class="open" onClick={() => onEdit(r)}>
                  <b>{describe(r)}</b>
                  <small>{t(`title.${r.type}`)}</small>
                </button>
                <button class={`del${armed === r.id ? ' armed' : ''}`} onClick={() => remove(r.id)}>
                  {armed === r.id ? t('list.confirm') : t('list.delete')}
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
      <p class="muted">{t('list.hint')}</p>
    </>
  );
}
