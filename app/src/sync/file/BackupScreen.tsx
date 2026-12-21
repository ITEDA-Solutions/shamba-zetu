import { useState } from 'preact/hooks';
import { t } from '../../i18n/i18n';
import { exportCsv, exportJson, importFile, TYPES } from './export';

export function BackupScreen({ onBack }: { onBack: () => void }) {
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  const run = async (fn: () => Promise<string>) => {
    try {
      setMsg({ text: await fn(), ok: true });
    } catch (e) {
      setMsg({ text: t(e instanceof Error && e.message.startsWith('err.') ? e.message : 'err.file'), ok: false });
    }
  };

  return (
    <section class="panel">
      <h2>{t('backup.title')}</h2>
      <p>{t('backup.why')}</p>
      <button class="primary" onClick={() => run(async () => t('backup.exported', { count: await exportJson() }))}>
        {t('backup.json')}
      </button>
      <h3>{t('backup.csv')}</h3>
      <div class="row">
        {TYPES.map((type) => (
          <button class="secondary" onClick={() => run(async () => (await exportCsv(type), t('saved')))}>
            {t(`title.${type}`)}
          </button>
        ))}
      </div>
      <label class="file">
        {t('backup.import')}
        <input
          type="file"
          accept=".json,.csv,application/json,text/csv"
          onChange={(e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (file) run(async () => t('backup.imported', { ...(await importFile(file)) }));
          }}
        />
      </label>
      {msg && (
        <p class={msg.ok ? 'ok' : 'error'} role="status">
          {msg.text}
        </p>
      )}
      <p class="muted">{t('backup.sheetsSoon')}</p>
      <button class="secondary" onClick={onBack}>
        {t('action.back')}
      </button>
    </section>
  );
}
