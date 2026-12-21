import { useEffect, useState } from 'preact/hooks';
import { t, getLang, setLang, type Lang } from './i18n/i18n';
import { RecordForm } from './records/RecordForm';
import { RecordList } from './records/RecordList';
import { Home } from './dashboard/Home';
import { Dashboard } from './dashboard/Dashboard';
import { BackupScreen } from './sync/file/BackupScreen';
import type { RecordType } from './records/types';

export type View = 'home' | RecordType | 'list' | 'dashboard' | 'backup';

declare const __APP_VERSION__: string;

export function App() {
  const [view, setView] = useState<View>('home');
  const [lang, setLangState] = useState<Lang>(getLang());

  // Each screen is a history entry, so the phone's Back button returns home
  // instead of closing the installed app.
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      setView((e.state?.view as View) ?? 'home');
      scrollTo(0, 0);
    };
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);

  const go = (v: View) => {
    if (v === 'home') {
      if (history.state?.view) return history.back();
    } else if (history.state?.view) history.replaceState({ view: v }, '');
    else history.pushState({ view: v }, '');
    setView(v);
    scrollTo(0, 0);
  };
  const back = () => go('home');
  const switchLang = (l: Lang) => {
    setLang(l);
    setLangState(l);
  };

  return (
    <>
      <header>
        <h1>Shamba Zetu</h1>
        <p>{t('app.tagline')}</p>
        <label class="lang">
          <span class="sr">{t('lang.label')}</span>
          <select value={lang} onChange={(e) => switchLang((e.target as HTMLSelectElement).value as Lang)}>
            <option value="en">English</option>
            <option value="sw">Kiswahili</option>
          </select>
        </label>
      </header>
      <main>
        {view === 'home' && (
          <nav>
            <button onClick={() => go('milk')}>{t('nav.milk')}</button>
            <button onClick={() => go('feed')}>{t('nav.feed')}</button>
            <button onClick={() => go('animal')}>{t('nav.animal')}</button>
            <button onClick={() => go('expense')}>{t('nav.expense')}</button>
            <button onClick={() => go('list')}>{t('nav.list')}</button>
            <button onClick={() => go('dashboard')}>{t('nav.dashboard')}</button>
            <button class="wide" onClick={() => go('backup')}>{t('nav.backup')}</button>
          </nav>
        )}
        {view === 'home' && <Home onBackup={() => go('backup')} />}
        {(view === 'milk' || view === 'feed' || view === 'animal' || view === 'expense') && (
          <RecordForm key={view} type={view} onDone={back} />
        )}
        {view === 'list' && <RecordList onBack={back} />}
        {view === 'dashboard' && <Dashboard onBack={back} />}
        {view === 'backup' && <BackupScreen onBack={back} />}
      </main>
      <footer>
        Shamba Zetu {__APP_VERSION__} · ITEDA Solutions · AGPL-3.0
      </footer>
    </>
  );
}
