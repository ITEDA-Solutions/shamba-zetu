import { useEffect, useState } from 'preact/hooks';
import { t } from '../i18n/i18n';
import { recordsBetween, summariesBetween } from '../db/db';
import { addDays, localDate } from '../db/summary';
import { BarChart } from '../dashboard/Charts';
import { kes, num } from '../dashboard/format';
import { Chips } from '../ui/Chips';
import type { AnimalRecord, DailySummary } from '../records/types';
import { monthMoney, monthRange, type MonthMoney } from './money';

/** What the farm earned: estimated profit for the month first, then milk per day. */
export function Report({ milkPrice, onSetPrice }: { milkPrice: number | null; onSetPrice: () => void }) {
  const [month, setMonth] = useState<0 | -1>(0);
  const [money, setMoney] = useState<MonthMoney | null>(null);
  const [days, setDays] = useState<DailySummary[] | null>(null);
  const today = localDate();

  useEffect(() => {
    const { from, to } = monthRange(today, month);
    Promise.all([summariesBetween(from, to), recordsBetween('animal', from, to, 500)]).then(([d, a]) => setMoney(monthMoney(d, a as AnimalRecord[], milkPrice)));
  }, [month, milkPrice]);

  useEffect(() => {
    const from = addDays(today, -13);
    summariesBetween(from, today).then((rows) => {
      const by = new Map(rows.map((r) => [r.date, r]));
      setDays(Array.from({ length: 14 }, (_, i) => by.get(addDays(from, i)) ?? { date: addDays(from, i), milkLitres: 0, feedKg: 0, feedCostKes: 0, expenseKes: 0 }));
    });
  }, []);

  const top = money ? Math.max(1, money.milkIncome ?? 0, money.sales, money.feed, money.other) : 1;
  const lines = money
    ? [
        money.milkIncome !== null && { label: t('report.milkIncome'), value: kes(money.milkIncome), w: money.milkIncome, color: 'var(--green)' },
        money.sales > 0 && { label: t('report.sales'), value: kes(money.sales), w: money.sales, color: '#1f5fa8' },
        { label: t('report.feed'), value: `− ${kes(money.feed)}`, w: money.feed, color: 'var(--amber-line)' },
        { label: t('report.other'), value: `− ${kes(money.other)}`, w: money.other, color: 'var(--error)' },
      ].filter(Boolean)
    : [];

  return (
    <>
      <h2>{t('report.title')}</h2>
      <Chips layout="grid2" options={['0', '-1'] as const} value={String(month) as '0' | '-1'} onPick={(m) => setMonth(Number(m) as 0 | -1)} text={(m) => t(m === '0' ? 'report.thisMonth' : 'report.lastMonth')} />

      {money && money.profit !== null && (
        <div class="profit">
          <span class="label" style="margin: 0">{t('report.profit')}</span>
          <div class="big">{money.profit < 0 ? `− ${kes(-money.profit)}` : kes(money.profit)}</div>
          <p class="small" style="margin-top: 6px">{t('report.how', { litres: num(money.litres), price: num(milkPrice ?? 0) })}</p>
        </div>
      )}
      {money && money.profit === null && (
        <div class="card notice" style="display: flex; flex-direction: column; gap: 10px">
          <div>
            <span class="label" style="margin: 0">{t('report.milkLitres')}</span>
            <span class="big">{num(money.litres)} L</span>
          </div>
          <p>{t('report.noPrice')}</p>
          <button class="btn primary" onClick={onSetPrice}>
            {t('report.setPrice')}
          </button>
        </div>
      )}

      {money && (
        <div class="card money">
          {lines.map((l) =>
            l ? (
              <div key={l.label}>
                <div class="line">
                  <b>{l.label}</b>
                  <b>{l.value}</b>
                </div>
                <div class="meter">
                  <i style={{ width: `${Math.round((l.w / top) * 100)}%`, background: l.color }} />
                </div>
              </div>
            ) : null,
          )}
        </div>
      )}

      <div class="card">
        <span class="label" style="color: var(--muted)">{t('report.milk14')}</span>
        {days && <BarChart label={t('report.milk14')} points={days.map((d) => ({ label: d.date, value: d.milkLitres }))} />}
      </div>
    </>
  );
}
