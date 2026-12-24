import { useState } from 'preact/hooks';
import { t, setLang, langChosen, type Lang } from '../i18n/i18n';
import { positive, saveSetting, type Settings } from '../settings/settings';
import { COUNT_ON } from '../count/config';
import { ConsentQuestion } from './Consent';

type Step = 'lang' | 'farm' | 'consent';

/** First run: language, farm name and milk price, then the count question if this build counts. */
export function Onboarding({ settings, onDone, onLang }: { settings: Settings; onDone: (s: Partial<Settings>) => void; onLang: (l: Lang) => void }) {
  // Worked out once: picking a language must not shift the steps that follow.
  const [steps] = useState<Step[]>(() => {
    const out: Step[] = [];
    if (!langChosen()) out.push('lang');
    if (!settings.onboarded) out.push('farm');
    if (COUNT_ON && settings.countConsent === null) out.push('consent');
    return out;
  });
  const [i, setI] = useState(0);
  const [changes, setChanges] = useState<Partial<Settings>>({});
  const step = steps[i];
  const counted: Step[] = steps.filter((s) => s !== 'lang');
  const n = counted.indexOf(step) + 1;

  const next = async (more: Partial<Settings> = {}) => {
    const all = { ...changes, ...more };
    setChanges(all);
    if (i + 1 < steps.length) return setI(i + 1);
    await saveSetting('onboarded', true);
    onDone({ ...all, onboarded: true });
  };

  const pick = (l: Lang) => {
    setLang(l);
    onLang(l);
    next();
  };

  const saveFarm = async (e: Event) => {
    e.preventDefault();
    const f = new FormData(e.target as HTMLFormElement);
    const farm = String(f.get('farm') ?? '').trim().slice(0, 60);
    const milkPrice = positive(String(f.get('price') ?? ''));
    await saveSetting('farm', farm);
    if (milkPrice !== null) await saveSetting('milkPrice', milkPrice);
    next(milkPrice !== null ? { farm, milkPrice } : { farm });
  };

  return (
    <main class="bare">
      {step === 'lang' && (
        <>
          <h1 style="margin-top: 40px">Shamba Zetu</h1>
          <p class="muted">Chagua lugha · Choose language</p>
          <button class="btn primary" onClick={() => pick('sw')}>Kiswahili</button>
          <button class="btn line" onClick={() => pick('en')}>English</button>
          <p class="muted">{t('onb.noAccount')}</p>
        </>
      )}
      {step === 'farm' && (
        <form onSubmit={saveFarm} style="display: flex; flex-direction: column; gap: 12px; margin-top: 16px">
          {counted.length > 1 && <p class="ok small">{t('onb.step', { n, total: counted.length })}</p>}
          <h1>{t('onb.welcome')}</h1>
          <label class="label" for="farm">{t('onb.farmQ')}</label>
          <input class="field text" id="farm" name="farm" maxLength={60} defaultValue={settings.farm} autoComplete="off" />
          <label class="label" for="price">{t('onb.priceQ')}</label>
          <input class="field" id="price" name="price" type="number" inputMode="decimal" min="0" step="any" defaultValue={settings.milkPrice?.toString() ?? ''} />
          <p class="muted">{t('onb.priceHint')}</p>
          <button class="btn primary" type="submit">{t('onb.next')}</button>
          <button class="btn text" type="button" onClick={() => next()}>{t('onb.skip')}</button>
        </form>
      )}
      {step === 'consent' && (
        <>
          {counted.length > 1 && <p class="ok small" style="margin-top: 16px">{t('onb.step', { n, total: counted.length })}</p>}
          <ConsentQuestion onAnswer={(yes) => next({ countConsent: yes })} />
        </>
      )}
    </main>
  );
}
