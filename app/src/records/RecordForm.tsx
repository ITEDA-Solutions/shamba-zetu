import { useState } from 'preact/hooks';
import { t } from '../i18n/i18n';
import { addRecord } from '../db/db';
import { localDate } from '../db/summary';
import { validate, ValidationError } from './validate';
import { ANIMAL_EVENTS, EXPENSE_CATEGORIES, MILK_SESSIONS, type RecordType } from './types';

interface Props {
  type: RecordType;
  onDone: () => void;
}

const Text = (p: { name: string; label: string; max: number; required?: boolean; hint?: string }) => (
  <>
    <label for={p.name}>{t(p.label)}</label>
    <input id={p.name} name={p.name} maxLength={p.max} required={p.required} placeholder={p.hint ? t(p.hint) : undefined} />
  </>
);

const Num = (p: { name: string; label: string; min: string; required?: boolean }) => (
  <>
    <label for={p.name}>{t(p.label)}</label>
    <input id={p.name} name={p.name} type="number" inputMode="decimal" min={p.min} step="0.01" required={p.required} />
  </>
);

const Choice = (p: { name: string; label: string; options: readonly string[] }) => (
  <>
    <label for={p.name}>{t(p.label)}</label>
    <select id={p.name} name={p.name}>
      {p.options.map((o) => (
        <option value={o}>{t(`opt.${o}`)}</option>
      ))}
    </select>
  </>
);

const Notes = (p: { name: string; label: string; max: number }) => (
  <>
    <label for={p.name}>{t(p.label)}</label>
    <textarea id={p.name} name={p.name} maxLength={p.max} rows={2} />
  </>
);

/** One form for all four logs. Uncontrolled inputs: no re-render per keystroke on slow phones. */
export function RecordForm({ type, onDone }: Props) {
  const [status, setStatus] = useState<{ msg: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: Event) {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const fields = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true);
    try {
      await addRecord(validate(type, fields));
      form.reset();
      (form.elements.namedItem('date') as HTMLInputElement).value = localDate();
      setStatus({ msg: t('saved'), ok: true });
    } catch (err) {
      setStatus({ msg: t(err instanceof ValidationError ? err.key : 'err.save'), ok: false });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section class="panel">
      <h2>{t(`title.${type}`)}</h2>
      <form onSubmit={submit}>
        <label for="date">{t('field.date')}</label>
        <input id="date" name="date" type="date" required defaultValue={localDate()} />
        {type === 'milk' && (
          <>
            <Choice name="session" label="field.session" options={MILK_SESSIONS} />
            <Num name="litres" label="field.litres" min="0.01" required />
            <Notes name="notes" label="field.notes" max={500} />
          </>
        )}
        {type === 'feed' && (
          <>
            <Text name="feedType" label="field.feedType" max={100} required hint="field.feedTypeHint" />
            <Num name="quantityKg" label="field.quantityKg" min="0.01" required />
            <Num name="costKes" label="field.costKes" min="0" required />
            <Notes name="notes" label="field.notes" max={500} />
          </>
        )}
        {type === 'animal' && (
          <>
            <Text name="animal" label="field.animal" max={100} required />
            <Choice name="eventType" label="field.eventType" options={ANIMAL_EVENTS} />
            <Notes name="details" label="field.details" max={500} />
            <Num name="amountKes" label="field.amountKesOptional" min="0" />
          </>
        )}
        {type === 'expense' && (
          <>
            <Choice name="category" label="field.category" options={EXPENSE_CATEGORIES} />
            <Text name="description" label="field.description" max={300} required />
            <Num name="amountKes" label="field.amountKes" min="0" required />
          </>
        )}
        <button class="primary" type="submit" disabled={busy}>
          {busy ? t('action.saving') : t('action.save')}
        </button>
      </form>
      {status && (
        <p class={status.ok ? 'ok' : 'error'} role="status">
          {status.msg}
        </p>
      )}
      <button class="secondary" onClick={onDone}>
        {t('action.back')}
      </button>
    </section>
  );
}
