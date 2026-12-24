import { useState } from 'preact/hooks';
import { t } from '../i18n/i18n';
import { deleteRecord, restoreRecord } from '../db/db';
import { localDate, addDays } from '../db/summary';
import { CheckIcon, UndoIcon } from '../ui/icons';
import { describe } from './describe';
import type { SavedInfo } from './RecordForm';

/** After a save: what was saved, an undo for a slip of the thumb, and the two likely next steps. */
export function Saved({ info, onAgain, onHome }: { info: SavedInfo; onAgain: () => void; onHome: () => void }) {
  const [undone, setUndone] = useState(false);
  const r = info.record;
  const today = localDate();
  const when = r.date === today ? t('form.today') : r.date === addDays(today, -1) ? t('form.yesterday') : r.date;

  const undo = async () => {
    if (info.before) await restoreRecord(info.before);
    else await deleteRecord(r.id);
    setUndone(true);
  };

  return (
    <>
      <div class="done">
        <div class={`ring${undone ? ' grey' : ''}`}>{undone ? <UndoIcon size={48} /> : <CheckIcon size={48} />}</div>
        <h2>{undone ? t('saved.undone') : info.before ? t('saved.changed') : t('saved.title')}</h2>
        <p style="font-size: 21px; font-weight: 700">
          {describe(r)} · {when}
        </p>
        {!undone && <p class="muted">{t('saved.onPhone')}</p>}
      </div>
      {!undone && (
        <button class="btn line" onClick={undo}>
          {t('saved.undo')}
        </button>
      )}
      <button class="btn soft" onClick={onAgain}>
        {t('saved.another')}
      </button>
      <button class="btn primary" onClick={onHome}>
        {t('saved.home')}
      </button>
    </>
  );
}
