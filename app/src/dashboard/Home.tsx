import { useEffect, useState } from 'preact/hooks';
import { t } from '../i18n/i18n';
import { getMeta, summariesBetween } from '../db/db';
import { addDays, localDate } from '../db/summary';
import { canInstall, install, installed, onInstallChange } from '../install/install';
import { kes, num } from './format';

/** Days since the last full backup, or null if there has never been one. */
export function daysSince(iso: string | undefined, now = new Date()): number | null {
  if (!iso) return null;
  return Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 86_400_000));
}

/** Two headline totals, read from at most 31 small daily-summary rows. */
export function Home({ onBackup }: { onBackup: () => void }) {
  const [totals, setTotals] = useState<{ milk: number; feedCost: number; any: boolean } | null>(null);
  const [lastBackup, setLastBackup] = useState<number | null | undefined>(undefined);
  const [installable, setInstallable] = useState(canInstall());

  useEffect(() => onInstallChange(() => setInstallable(canInstall())), []);

  useEffect(() => {
    const today = localDate();
    const monthStart = `${today.slice(0, 8)}01`;
    const from = monthStart < addDays(today, -6) ? monthStart : addDays(today, -6);
    summariesBetween(from, today).then((days) => {
      const weekFrom = addDays(today, -6);
      setTotals({
        milk: days.filter((d) => d.date >= weekFrom).reduce((s, d) => s + d.milkLitres, 0),
        feedCost: days.filter((d) => d.date >= monthStart).reduce((s, d) => s + d.feedCostKes, 0),
        any: days.some((d) => d.milkLitres > 0 || d.feedKg > 0 || d.expenseKes > 0),
      });
    });
    getMeta<string>('lastBackup').then((iso) => setLastBackup(daysSince(iso)));
  }, []);

  // Nudge only once there is something to lose and the last backup is a week old.
  const nudge = totals?.any && (lastBackup === null || (lastBackup ?? 0) >= 7);

  return (
    <section>
      {installable && (
        <div class="panel">
          <p>{t('install.why')}</p>
          <button class="primary" onClick={() => install()}>
            {t('install.button')}
          </button>
        </div>
      )}
      <div class="metrics">
        <div class="metric">
          <small>{t('home.weekMilk')}</small>
          <strong>{totals ? `${num(totals.milk)} L` : '…'}</strong>
        </div>
        <div class="metric">
          <small>{t('home.monthFeed')}</small>
          <strong>{totals ? kes(totals.feedCost) : '…'}</strong>
        </div>
      </div>
      {nudge && (
        <div class="panel notice">
          <p>{lastBackup === null ? t('home.noBackup') : t('home.oldBackup', { days: lastBackup ?? 0 })}</p>
          <button class="secondary" onClick={onBackup}>
            {t('nav.backup')}
          </button>
        </div>
      )}
      <p class="muted">{t('home.hint')}</p>
      {!installed() && !installable && <p class="muted">{t('install.manual')}</p>}
    </section>
  );
}
