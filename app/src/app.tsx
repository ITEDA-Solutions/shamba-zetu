import { useEffect, useState } from 'preact/hooks';
import { t, getLang, setLang, langChosen, type Lang } from './i18n/i18n';
import { getMeta } from './db/db';
import { loadSettings, type Settings } from './settings/settings';
import { daysSince } from './today/logic';
import { Today } from './today/Today';
import { RecordForm, type SavedInfo } from './records/RecordForm';
import { Saved } from './records/Saved';
import { RecordList } from './records/RecordList';
import { Report } from './report/Report';
import { BackupScreen } from './sync/file/BackupScreen';
import { More } from './more/More';
import { Onboarding } from './onboarding/Onboarding';
import { MoreIcon, RecordsIcon, ReportIcon, TodayIcon } from './ui/icons';
import type { FarmRecord, RecordType } from './records/types';

export type View = 'today' | RecordType | 'edit' | 'saved' | 'records' | 'report' | 'backup' | 'more';
const FORMS: View[] = ['milk', 'feed', 'animal', 'expense'];

export function App() {
  const [view, setView] = useState<View>('today');
  const [lang, setLangState] = useState<Lang>(getLang());
  const [settings, setSettings] = useState<Settings | null>(null);
  const [backupDays, setBackupDays] = useState<number | null>(null);
  const [editing, setEditing] = useState<FarmRecord | null>(null);
  const [saved, setSaved] = useState<SavedInfo | null>(null);
  const [focusPrice, setFocusPrice] = useState(false);

  const readBackup = () => getMeta<string>('lastBackup').then((iso) => setBackupDays(daysSince(iso)));
  useEffect(() => {
    loadSettings().then(setSettings);
    readBackup();
  }, []);

  // Each screen is a history entry, so the phone's Back button returns to Today
  // instead of closing the installed app.
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      setView((e.state?.view as View) ?? 'today');
      scrollTo(0, 0);
    };
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);

  const go = (v: View) => {
    setFocusPrice(false);
    if (v === 'today') {
      if (history.state?.view) return history.back();
    } else if (history.state?.view) history.replaceState({ view: v }, '');
    else history.pushState({ view: v }, '');
    setView(v);
    scrollTo(0, 0);
  };
  const switchLang = (l: Lang) => {
    setLang(l);
    setLangState(l);
  };
  const patch = (s: Partial<Settings>) => setSettings((cur) => (cur ? { ...cur, ...s } : cur));

  if (!settings) return null;
  if (!langChosen() || !settings.onboarded) {
    return <Onboarding settings={settings} onLang={setLangState} onDone={patch} />;
  }

  const onSaved = (info: SavedInfo) => {
    setSaved(info);
    go('saved');
  };
  const formType = view === 'edit' ? editing?.type : FORMS.includes(view) ? (view as RecordType) : undefined;
  const tab = view === 'records' || view === 'edit' ? 'records' : view === 'report' ? 'report' : view === 'more' || view === 'backup' ? 'more' : 'today';
  const pill = backupDays === null ? ['warn', t('pill.none')] : backupDays >= 7 ? ['warn', `⚠ ${t('pill.days', { days: backupDays })}`] : ['ok', backupDays === 0 ? t('pill.ok') : t('pill.days', { days: backupDays })];
  const titles: Partial<Record<View, string>> = { records: t('list.title'), report: t('report.title'), more: t('more.title'), backup: t('backup.title') };
  const tabs = [
    ['today', t('nav.today'), TodayIcon],
    ['records', t('nav.records'), RecordsIcon],
    ['report', t('nav.report'), ReportIcon],
    ['more', t('nav.more'), MoreIcon],
  ] as const;

  return (
    <>
      <header class="top">
        <span>
          <b>{titles[view] ?? (settings.farm || 'Shamba Zetu')}</b>
          <small>{t('app.offline')}</small>
        </span>
        <button class={`pill ${pill[0]}`} onClick={() => go('backup')}>
          {pill[1]}
        </button>
      </header>
      <main class={view === 'saved' ? 'bare' : ''}>
        {view === 'today' && <Today go={go} settings={settings} onConsent={(yes) => patch({ countConsent: yes })} />}
        {formType && (
          <RecordForm
            key={view === 'edit' ? editing?.id : view}
            type={formType}
            editing={view === 'edit' ? editing ?? undefined : undefined}
            settings={settings}
            onSaved={onSaved}
            onCancel={() => (view === 'edit' ? go('records') : go('today'))}
            onBagKg={(bagKg) => patch({ bagKg })}
          />
        )}
        {view === 'saved' && saved && <Saved info={saved} onAgain={() => go(saved.before ? 'records' : saved.record.type)} onHome={() => go('today')} />}
        {view === 'records' && (
          <RecordList
            onEdit={(r) => {
              setEditing(r);
              go('edit');
            }}
          />
        )}
        {view === 'report' && (
          <Report
            milkPrice={settings.milkPrice}
            onSetPrice={() => {
              go('more');
              setFocusPrice(true);
            }}
          />
        )}
        {view === 'backup' && <BackupScreen days={backupDays} onChange={readBackup} />}
        {view === 'more' && <More settings={settings} lang={lang} onLang={switchLang} onSettings={patch} onBackup={() => go('backup')} focusPrice={focusPrice} />}
      </main>
      {view !== 'saved' && (
        <nav class="tabs" aria-label="Shamba Zetu">
          {tabs.map(([v, label, Icon]) => (
            <button key={v} aria-current={tab === v ? 'page' : undefined} onClick={() => go(v)}>
              <Icon />
              {label}
            </button>
          ))}
        </nav>
      )}
    </>
  );
}
