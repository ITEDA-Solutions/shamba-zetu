import { t } from '../i18n/i18n';
import { saveSetting } from '../settings/settings';
import { count } from '../count/config';

/** Asks once whether this phone may be counted. Saying no sends nothing, ever. */
export function ConsentQuestion({ onAnswer, card }: { onAnswer: (yes: boolean) => void; card?: boolean }) {
  const answer = async (yes: boolean) => {
    await saveSetting('countConsent', yes);
    if (yes) count();
    onAnswer(yes);
  };
  return (
    <div class={card ? 'card' : ''} style="display: flex; flex-direction: column; gap: 12px">
      {card ? <b>{t('consent.title')}</b> : <h1>{t('consent.title')}</h1>}
      <p>{t('consent.body')}</p>
      <p class="muted">{t('consent.never')}</p>
      <button class="btn primary" onClick={() => answer(true)}>{t('consent.yes')}</button>
      <button class="btn line" onClick={() => answer(false)}>{t('consent.no')}</button>
      <p class="muted small">{t('consent.later')}</p>
    </div>
  );
}
