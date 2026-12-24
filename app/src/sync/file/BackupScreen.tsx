import { useState } from 'preact/hooks';
import { t } from '../../i18n/i18n';
import { exportCsv, exportJson, importFile, TYPES } from './export';

/** Backup status first, one tap to send a full backup, and restore from a file. */
export function BackupScreen({ days, onChange }: { days: number | null; onChange: () => void }) {
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  const run = async (fn: () => Promise<string>) => {
    try {
      setMsg({ text: await fn(), ok: true });
      onChange();
    } catch (e) {
      setMsg({ text: t(e instanceof Error && e.message.startsWith('err.') ? e.message : 'err.file'), ok: false });
    }
  };

  const fresh = days !== null && days < 7;
  return (
    <>
      <h2>{t('backup.title')}</h2>
      <div class={`card ${fresh ? 'good' : 'notice'}`}>
        <b style="font-size: 18px">{days === null ? t('backup.none') : days === 0 ? t('backup.today') : t('backup.days', { days })}</b>
        <p style="margin-top: 4px">{t('backup.why')}</p>
      </div>
      <button class="btn primary" style="min-height: 64px" onClick={() => run(async () => t('backup.exported', { count: await exportJson() }))}>
        {t('backup.share')}
      </button>
      {msg && (
        <p class={msg.ok ? 'ok' : 'error'} role="status">
          {msg.text}
        </p>
      )}
      <button class="btn line" disabled>
        {t('backup.sheet')}
      </button>
      <label class="btn line file-btn">
        {t('backup.restore')}
        <input
          type="file"
          accept=".json,.csv,application/json,text/csv"
          onChange={(e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (file) run(async () => t('backup.imported', { ...(await importFile(file)) }));
          }}
        />
      </label>
      <p class="muted">{t('backup.tip')}</p>
      <div>
        <span class="label">{t('backup.csv')}</span>
        <div class="chips grid2">
          {TYPES.map((type) => (
            <button class="chip" key={type} onClick={() => run(async () => (await exportCsv(type), t('saved.title')))}>
              {t(`title.${type}`)}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
