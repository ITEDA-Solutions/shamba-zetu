import { useState } from 'preact/hooks';
import { t, getLang, setLang, type Lang } from './i18n/i18n';
import { RecordForm } from './records/RecordForm';
import { Home } from './dashboard/Home';
import { Dashboard } from './dashboard/Dashboard';
import { BackupScreen } from './sync/file/BackupScreen';
import type { RecordType } from './records/types';

export type View = 'home' | RecordType | 'dashboard' | 'backup';

export function App() {
  const [view, setView] = useState<View>('home');
  const [lang, setLangState] = useState<Lang>(getLang());

  const go = (v: View) => {
    setView(v);
    scrollTo(0, 0);
  };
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
        <nav>
          <button onClick={() => go('milk')}>{t('nav.milk')}</button>
          <button onClick={() => go('feed')}>{t('nav.feed')}</button>
          <button onClick={() => go('animal')}>{t('nav.animal')}</button>
          <button onClick={() => go('expense')}>{t('nav.expense')}</button>
          <button onClick={() => go('dashboard')}>{t('nav.dashboard')}</button>
          <button onClick={() => go('backup')}>{t('nav.backup')}</button>
        </nav>
        {view === 'home' && <Home />}
        {(view === 'milk' || view === 'feed' || view === 'animal' || view === 'expense') && (
          <RecordForm key={view} type={view} onDone={() => go('home')} />
        )}
        {view === 'dashboard' && <Dashboard onBack={() => go('home')} />}
        {view === 'backup' && <BackupScreen onBack={() => go('home')} />}
      </main>
    </>
  );
}
