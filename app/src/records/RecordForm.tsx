import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../i18n/i18n';
import { addRecord, recordsBetween, updateRecord } from '../db/db';
import { addDays, localDate } from '../db/summary';
import { num } from '../dashboard/format';
import { validate, ValidationError } from './validate';
import { ANIMAL_EVENTS, EXPENSE_CATEGORIES, MILK_SESSIONS, type FarmRecord, type MilkRecord, type RecordType } from './types';
import { nextSession } from '../today/logic';
import { Chips } from '../ui/Chips';
import { saveSetting, type Settings } from '../settings/settings';

type Session = (typeof MILK_SESSIONS)[number];
type Day = 't' | 'y' | 'o';

export interface SavedInfo {
  record: FarmRecord;
  before?: FarmRecord; // set when an existing record was changed
}

interface Props {
  type: RecordType;
  editing?: FarmRecord;
  settings: Settings;
  onSaved: (info: SavedInfo) => void;
  onCancel: () => void;
  onBagKg: (kg: number) => void;
}

const NEW = '\u0000new';
const uniq = (xs: string[]) => [...new Set(xs.filter(Boolean))];

/**
 * One form for all four logs. Choices are big buttons, typed fields are uncontrolled
 * (no re-render per keystroke on slow phones), and a saved record can be changed in place.
 */
export function RecordForm({ type, editing, settings, onSaved, onCancel, onBagKg }: Props) {
  const today = localDate();
  const yesterday = addDays(today, -1);
  const e = editing as (FarmRecord & Record<string, unknown>) | undefined;
  const startDay: Day = !e || e.date === today ? 't' : e.date === yesterday ? 'y' : 'o';

  const [day, setDay] = useState<Day>(startDay);
  const [session, setSession] = useState<Session>((e?.session as Session) ?? 'Morning');
  const [feedType, setFeedType] = useState<string>((e?.feedType as string) ?? '');
  const [unit, setUnit] = useState<'kg' | 'bag'>(e ? 'kg' : 'bag');
  const [animal, setAnimal] = useState<string>((e?.animal as string) ?? '');
  const [event, setEvent] = useState<(typeof ANIMAL_EVENTS)[number]>((e?.eventType as (typeof ANIMAL_EVENTS)[number]) ?? 'Illness');
  const [category, setCategory] = useState<(typeof EXPENSE_CATEGORIES)[number]>((e?.category as (typeof EXPENSE_CATEGORIES)[number]) ?? 'Vet');
  const [recent, setRecent] = useState<{ feeds: string[]; animals: string[]; milk: MilkRecord[] }>({ feeds: [], animals: [], milk: [] });
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const litresRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (type === 'milk') {
      recordsBetween('milk', addDays(today, -7), today, 40).then((rows) => {
        const milk = rows as MilkRecord[];
        if (!e) setSession(nextSession(new Date().getHours(), new Set(milk.filter((r) => r.date === today).map((r) => r.session))));
        setRecent((r) => ({ ...r, milk }));
      });
    }
    if (type === 'feed') {
      recordsBetween('feed', addDays(today, -180), today, 60).then((rows) => {
        const feeds = uniq([...rows.map((r) => (r.type === 'feed' ? r.feedType : '')), t('feed.dairyMeal'), t('feed.napier'), t('feed.hay'), t('feed.bran')]).slice(0, 6);
        setRecent((r) => ({ ...r, feeds }));
        if (!e) setFeedType(feeds[0]);
      });
    }
    if (type === 'animal') {
      recordsBetween('animal', addDays(today, -365), today, 100).then((rows) => {
        const animals = uniq(rows.map((r) => (r.type === 'animal' ? r.animal : ''))).slice(0, 8);
        setRecent((r) => ({ ...r, animals }));
        if (!e) setAnimal(animals[0] ?? NEW);
      });
    }
  }, [type]);

  const step = (d: number) => {
    const el = litresRef.current;
    if (!el) return;
    const v = Math.max(0, (Number(el.value) || 0) + d);
    el.value = String(Math.round(v * 10) / 10);
  };

  const feeds = e && !recent.feeds.includes(e.feedType as string) ? [e.feedType as string, ...recent.feeds] : recent.feeds;
  const animals = e && !recent.animals.includes(e.animal as string) ? [e.animal as string, ...recent.animals] : recent.animals;
  const last = recent.milk.find((r) => r.session === session && r.id !== e?.id);

  async function submit(ev: Event) {
    ev.preventDefault();
    const f = Object.fromEntries(new FormData(ev.target as HTMLFormElement)) as Record<string, string>;
    const date = day === 't' ? today : day === 'y' ? yesterday : f.date;
    let fields: Record<string, string>;
    if (type === 'milk') fields = { date, session, litres: f.litres, notes: f.notes };
    else if (type === 'feed') {
      let kg = Number(f.qty);
      if (unit === 'bag') {
        const bag = Number(f.bagKg) || settings.bagKg;
        if (bag !== settings.bagKg && bag > 0) {
          await saveSetting('bagKg', bag);
          onBagKg(bag);
        }
        kg = kg * bag;
      }
      fields = { date, feedType: feedType === NEW ? f.feedName : feedType, quantityKg: f.qty === '' ? '' : String(kg), costKes: f.costKes, notes: f.notes };
    } else if (type === 'animal') fields = { date, animal: animal === NEW ? f.animalName : animal, eventType: event, details: f.notes, amountKes: f.amountKes };
    else fields = { date, category, description: f.notes?.trim() || t(`opt.${category}`), amountKes: f.amountKes };

    setBusy(true);
    try {
      const input = validate(type, fields);
      if (e) {
        const before = await updateRecord(e.id, input);
        onSaved({ record: { ...e, ...input } as FarmRecord, before });
      } else onSaved({ record: await addRecord(input) });
    } catch (err) {
      setStatus(t(err instanceof ValidationError ? err.key : 'err.save'));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} style="display: flex; flex-direction: column; gap: 14px">
      <h2>{e ? t('form.change') : t(`title.${type}`)}</h2>

      <div>
        <span class="label">{t('form.when')}</span>
        <Chips layout="grid3" options={['t', 'y', 'o'] as const} value={day} onPick={setDay} text={(d) => t(d === 't' ? 'form.today' : d === 'y' ? 'form.yesterday' : 'form.otherDay')} />
        {day === 'o' && (
          <input class="field text" style="margin-top: 8px" aria-label={t('field.date')} name="date" type="date" max={today} required defaultValue={e?.date ?? addDays(today, -2)} />
        )}
      </div>

      {type === 'milk' && (
        <>
          <div>
            <span class="label">{t('field.session')}</span>
            <Chips layout="grid3" options={MILK_SESSIONS} value={session} onPick={setSession} text={(s) => t(`opt.${s}`)} />
          </div>
          <div>
            <label class="label" for="litres">{t('field.litres')}</label>
            <div class="stepper">
              <button type="button" aria-label="− 0.5" onClick={() => step(-0.5)}>−</button>
              <input ref={litresRef} id="litres" name="litres" type="number" inputMode="decimal" min="0.1" step="any" required defaultValue={e ? String(e.litres) : ''} />
              <button type="button" aria-label="+ 0.5" onClick={() => step(0.5)}>+</button>
            </div>
            {last && <p class="muted small" style="margin-top: 6px">{t('form.last', { session: t(`opt.${session}`).toLowerCase(), litres: num(last.litres) })}</p>}
          </div>
        </>
      )}

      {type === 'feed' && (
        <>
          <div>
            <span class="label">{t('field.feedType')}</span>
            <Chips round options={[...feeds, NEW]} value={feedType} onPick={setFeedType} text={(o) => (o === NEW ? t('form.other') : o)} />
            {feedType === NEW && <input class="field text" style="margin-top: 8px" aria-label={t('field.feedName')} placeholder={t('field.feedName')} name="feedName" maxLength={100} required />}
          </div>
          <div>
            <span class="label">{t('field.qty')}</span>
            <div class="row">
              <input class="field narrow" aria-label={t('field.qty')} name="qty" type="number" inputMode="decimal" min="0.1" step="any" required defaultValue={e ? String(e.quantityKg) : '1'} />
              <Chips options={['bag', 'kg'] as const} value={unit} onPick={setUnit} text={(u) => t(u === 'bag' ? 'unit.bag' : 'unit.kg')} />
            </div>
            {unit === 'bag' && (
              <label class="muted small" style="display: flex; align-items: center; gap: 8px; margin-top: 8px">
                {t('field.bagKg')}
                <input class="field" style="width: 100px; min-height: 48px; font-size: 18px" name="bagKg" type="number" inputMode="decimal" min="1" defaultValue={String(settings.bagKg)} />
              </label>
            )}
          </div>
          <div>
            <label class="label" for="costKes">{t('field.costKes')}</label>
            <input class="field" id="costKes" name="costKes" type="number" inputMode="decimal" min="0" required defaultValue={e ? String(e.costKes) : ''} />
          </div>
        </>
      )}

      {type === 'animal' && (
        <>
          <div>
            <span class="label">{t('field.which')}</span>
            <Chips round options={[...animals, NEW]} value={animal} onPick={setAnimal} text={(o) => (o === NEW ? t('form.new') : o)} />
            {animal === NEW && <input class="field text" style="margin-top: 8px" aria-label={t('field.animalName')} placeholder={t('field.animalName')} name="animalName" maxLength={100} required />}
          </div>
          <div>
            <span class="label">{t('field.whatHappened')}</span>
            <Chips layout="grid3" options={ANIMAL_EVENTS} value={event} onPick={setEvent} text={(o) => t(`opt.${o}`)} />
          </div>
          <div>
            <label class="label" for="amountKes">{t('field.amountKesOptional')}</label>
            <input class="field" id="amountKes" name="amountKes" type="number" inputMode="decimal" min="0" defaultValue={e && e.amountKes !== null ? String(e.amountKes) : ''} />
          </div>
        </>
      )}

      {type === 'expense' && (
        <>
          <div>
            <span class="label">{t('field.forWhat')}</span>
            <Chips layout="grid2" options={EXPENSE_CATEGORIES} value={category} onPick={setCategory} text={(o) => t(`opt.${o}`)} />
          </div>
          <div>
            <label class="label" for="amountKes">{t('field.amountKes')}</label>
            <input class="field" id="amountKes" name="amountKes" type="number" inputMode="decimal" min="0" required defaultValue={e ? String(e.amountKes) : ''} />
          </div>
        </>
      )}

      <div>
        <label class="label" for="notes">{t('field.notes')}</label>
        <input
          class="field text"
          id="notes"
          name="notes"
          maxLength={type === 'expense' ? 300 : 500}
          defaultValue={e ? String((type === 'animal' ? e.details : type === 'expense' ? e.description : e.notes) ?? '') : ''}
        />
      </div>

      {status && (
        <p class="error" role="status">
          {status}
        </p>
      )}
      <button class="btn primary" type="submit" disabled={busy}>
        {busy ? t('action.saving') : t('action.save')}
      </button>
      <button class="btn text" type="button" onClick={onCancel}>
        {t('action.cancel')}
      </button>
    </form>
  );
}
