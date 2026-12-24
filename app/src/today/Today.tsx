import { useEffect, useState } from 'preact/hooks';
import { t } from '../i18n/i18n';
import { recordsBetween, summariesBetween } from '../db/db';
import { addDays, localDate } from '../db/summary';
import { canInstall, install, installed, onInstallChange } from '../install/install';
import { MILK_SESSIONS, type MilkRecord } from '../records/types';
import { num } from '../dashboard/format';
import { AnimalIcon, ExpenseIcon, FeedIcon, MilkIcon } from '../ui/icons';
import { COUNT_ON } from '../count/config';
import { ConsentQuestion } from '../onboarding/Consent';
import { nextSession, weekChange } from './logic';
import type { Settings } from '../settings/settings';

type Go = (v: 'milk' | 'feed' | 'animal' | 'expense' | 'report') => void;

/** Today: the twice-daily milk entry first, then what was saved today and this week. */
export function Today({ go, settings, onConsent }: { go: Go; settings: Settings; onConsent: (yes: boolean) => void }) {
  const [bySession, setBySession] = useState<Record<string, number> | null>(null);
  const [week, setWeek] = useState<{ now: number; before: number } | null>(null);
  const [installable, setInstallable] = useState(canInstall());

  useEffect(() => onInstallChange(() => setInstallable(canInstall())), []);
  useEffect(() => {
    const today = localDate();
    recordsBetween('milk', today, today, 20).then((rows) => {
      const s: Record<string, number> = {};
      for (const r of rows as MilkRecord[]) s[r.session] = (s[r.session] ?? 0) + r.litres;
      setBySession(s);
    });
    summariesBetween(addDays(today, -13), today).then((days) => {
      const cut = addDays(today, -6);
      setWeek({
        now: days.filter((d) => d.date >= cut).reduce((a, d) => a + d.milkLitres, 0),
        before: days.filter((d) => d.date < cut).reduce((a, d) => a + d.milkLitres, 0),
      });
    });
  }, []);

  const saved = new Set(Object.keys(bySession ?? {})) as Set<(typeof MILK_SESSIONS)[number]>;
  const next = nextSession(new Date().getHours(), saved);
  const both = saved.has('Morning') && saved.has('Evening');
  const total = Object.values(bySession ?? {}).reduce((a, b) => a + b, 0);
  const change = week ? weekChange(week.now, week.before) : null;
  const trend = change === null ? '' : change > 0 ? t('today.up', { pct: change }) : change < 0 ? t('today.down', { pct: -change }) : t('today.same');

  return (
    <>
      <button class="hero" onClick={() => go('milk')}>
        <MilkIcon size={46} color="#fff" />
        <span>
          <b>{t('today.recordMilk')}</b>
          <span>{both ? t('today.allDone') : t('today.next', { session: t(`opt.${next}`) })}</span>
        </span>
      </button>

      <div class="card">
        <span class="label" style="color: var(--muted)">{t('today.milk')}</span>
        <div>
          <span class="big">{bySession ? num(total) : '…'}</span> <b>L</b>
        </div>
        <div class="sessions">
          {MILK_SESSIONS.map((s) => (
            <div class={`slot${bySession && bySession[s] === undefined ? ' empty' : ''}`} key={s}>
              <small>{t(`opt.${s}`)}</small>
              <b>{bySession ? (bySession[s] === undefined ? t('today.notYet') : `${num(bySession[s])} L`) : '…'}</b>
            </div>
          ))}
        </div>
      </div>

      <div class="tiles">
        <button class="tile" onClick={() => go('feed')}>
          <FeedIcon size={36} color="#9a5b00" />
          {t('today.feed')}
        </button>
        <button class="tile" onClick={() => go('animal')}>
          <AnimalIcon size={36} color="#1f5fa8" />
          {t('today.animal')}
        </button>
        <button class="tile" onClick={() => go('expense')}>
          <ExpenseIcon size={36} color="#a32323" />
          {t('today.expense')}
        </button>
      </div>

      <button class="week" onClick={() => go('report')}>
        <span>
          <span class="label" style="color: var(--muted); margin: 0">{t('today.week')}</span>
          <b>{week ? `${num(week.now)} L` : '…'}</b>
        </span>
        {trend && <span class="trend">{trend}</span>}
      </button>

      {COUNT_ON && settings.onboarded && settings.countConsent === null && <ConsentQuestion card onAnswer={onConsent} />}

      {installable && (
        <div class="card" style="display: flex; flex-direction: column; gap: 10px">
          <p>{t('install.why')}</p>
          <button class="btn primary" onClick={() => install()}>
            {t('install.button')}
          </button>
        </div>
      )}
      {!installed() && !installable && <p class="muted">{t('install.manual')}</p>}
    </>
  );
}
