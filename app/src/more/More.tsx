import { useState } from 'preact/hooks';
import { t, type Lang } from '../i18n/i18n';
import { positive, saveSetting, type Settings } from '../settings/settings';
import { COUNT_ON, count } from '../count/config';
import { Chips } from '../ui/Chips';

declare const __APP_VERSION__: string;

/** Language, farm settings, the count switch and feedback. Each change saves at once. */
export function More({ settings, lang, onLang, onSettings, onBackup, focusPrice }: {
  settings: Settings;
  lang: Lang;
  onLang: (l: Lang) => void;
  onSettings: (s: Partial<Settings>) => void;
  onBackup: () => void;
  focusPrice?: boolean;
}) {
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const save = async <K extends keyof Settings>(key: K, value: Settings[K]) => {
    await saveSetting(key, value);
    onSettings({ [key]: value } as Partial<Settings>);
    setSavedKey(key);
  };
  const canShare = typeof navigator.share === 'function';

  return (
    <>
      <h2>{t('more.title')}</h2>
      <div class="card">
        <span class="label">{t('lang.label')}</span>
        <Chips layout="grid2" options={['sw', 'en'] as const} value={lang} onPick={onLang} text={(l) => (l === 'sw' ? 'Kiswahili' : 'English')} />
      </div>
      <div class="card flush">
        <div class="setting">
          <label class="label" for="farm">{t('more.farm')}</label>
          <input class="field text" id="farm" maxLength={60} defaultValue={settings.farm} onChange={(e) => save('farm', (e.target as HTMLInputElement).value.trim())} />
        </div>
        <div class="setting">
          <label class="label" for="price">{t('more.price')}</label>
          <input
            class="field"
            id="price"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            autoFocus={focusPrice}
            defaultValue={settings.milkPrice?.toString() ?? ''}
            onChange={(e) => save('milkPrice', positive((e.target as HTMLInputElement).value))}
          />
          {savedKey === 'milkPrice' && <p class="ok small" style="margin-top: 6px">{t('saved.title')}</p>}
        </div>
        <div class="setting">
          <label class="label" for="bag">{t('more.bag')}</label>
          <input class="field" id="bag" type="number" inputMode="decimal" min="1" defaultValue={String(settings.bagKg)} onChange={(e) => {
            const v = positive((e.target as HTMLInputElement).value);
            if (v !== null) save('bagKg', v);
          }} />
        </div>
        <button class="list-btn" onClick={onBackup}>
          <span>{t('backup.title')}</span>
          <b class="ok">›</b>
        </button>
        {COUNT_ON && (
          <button
            class="list-btn"
            aria-pressed={settings.countConsent === true}
            onClick={() => {
              const on = settings.countConsent !== true;
              save('countConsent', on);
              if (on) count();
            }}
          >
            <span>
              {t('more.count')}
              <br />
              <span class="muted small">{t('more.countHint')}</span>
            </span>
            <span class={`toggle${settings.countConsent === true ? ' on' : ''}`}>{settings.countConsent === true ? t('more.on') : t('more.off')}</span>
          </button>
        )}
      </div>
      {canShare && (
        <button class="btn line" onClick={() => navigator.share({ text: t('more.feedbackText') }).catch(() => {})}>
          {t('more.feedback')}
        </button>
      )}
      <footer>Shamba Zetu {__APP_VERSION__} · ITEDA Solutions · AGPL-3.0</footer>
    </>
  );
}
