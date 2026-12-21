import { useEffect, useState } from 'preact/hooks';
import { t } from '../i18n/i18n';
import { summariesBetween } from '../db/db';
import { addDays, localDate } from '../db/summary';
import { kes, num } from './format';

/** Two headline totals, read from at most 31 small daily-summary rows. */
export function Home() {
  const [totals, setTotals] = useState<{ milk: number; feedCost: number } | null>(null);

  useEffect(() => {
    const today = localDate();
    const monthStart = `${today.slice(0, 8)}01`;
    const from = monthStart < addDays(today, -6) ? monthStart : addDays(today, -6);
    summariesBetween(from, today).then((days) => {
      const weekFrom = addDays(today, -6);
      setTotals({
        milk: days.filter((d) => d.date >= weekFrom).reduce((s, d) => s + d.milkLitres, 0),
        feedCost: days.filter((d) => d.date >= monthStart).reduce((s, d) => s + d.feedCostKes, 0),
      });
    });
  }, []);

  return (
    <section>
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
      <p class="muted">{t('home.hint')}</p>
    </section>
  );
}
