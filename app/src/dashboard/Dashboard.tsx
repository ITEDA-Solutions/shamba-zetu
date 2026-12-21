import { useEffect, useState } from 'preact/hooks';
import { t } from '../i18n/i18n';
import { recordsBetween, summariesBetween } from '../db/db';
import { addDays, localDate } from '../db/summary';
import type { DailySummary, ExpenseRecord } from '../records/types';
import { BarChart, LineChart } from './Charts';
import { kes } from './format';

/** Last 30 days from the daily summaries, plus the 10 newest expenses. */
export function Dashboard({ onBack }: { onBack: () => void }) {
  const [days, setDays] = useState<DailySummary[] | null>(null);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);

  useEffect(() => {
    const today = localDate();
    const from = addDays(today, -29);
    summariesBetween(from, today).then((rows) => {
      const byDate = new Map(rows.map((r) => [r.date, r]));
      const filled: DailySummary[] = [];
      for (let i = 0; i < 30; i++) {
        const date = addDays(from, i);
        filled.push(byDate.get(date) ?? { date, milkLitres: 0, feedKg: 0, feedCostKes: 0, expenseKes: 0 });
      }
      setDays(filled);
    });
    recordsBetween('expense', '0000-01-01', '9999-12-31', 10).then((r) => setExpenses(r as ExpenseRecord[]));
  }, []);

  return (
    <section>
      <div class="panel">
        <h2>{t('dash.milk30')}</h2>
        {days && <LineChart label={t('dash.milk30')} points={days.map((d) => ({ label: d.date, value: d.milkLitres }))} />}
      </div>
      <div class="panel">
        <h2>{t('dash.feed30')}</h2>
        {days && <BarChart label={t('dash.feed30')} points={days.map((d) => ({ label: d.date, value: d.feedKg }))} />}
      </div>
      <div class="panel">
        <h2>{t('dash.expenses')}</h2>
        {expenses.length === 0 ? (
          <p class="muted">{t('dash.none')}</p>
        ) : (
          <table>
            <tbody>
              {expenses.map((e) => (
                <tr key={e.id}>
                  <td>{e.date}</td>
                  <td>{t(`opt.${e.category}`)}</td>
                  <td>{e.description}</td>
                  <td class="num">{kes(e.amountKes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <button class="secondary" onClick={onBack}>
        {t('action.back')}
      </button>
    </section>
  );
}
