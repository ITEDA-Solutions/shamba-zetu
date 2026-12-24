// The opt-in user count. Loaded lazily after start-up, and only when a receiver
// address was set at build time. Sends nothing unless the farmer said yes.
// What is sent: the event (install or active), the app version and the ISO week. Nothing else.
import { getMeta, setMeta } from '../db/db';
import { installed } from '../install/install';
import { eventsToSend, isoWeek } from './logic';

declare const __APP_VERSION__: string;
declare const __COUNT_URL__: string;

export async function runCount(): Promise<void> {
  if (!navigator.onLine) return;
  const week = isoWeek(new Date());
  const events = eventsToSend(
    {
      configured: __COUNT_URL__ !== '',
      consent: ((await getMeta<boolean>('countConsent')) ?? null) as boolean | null,
      standalone: installed(),
      installSent: (await getMeta<boolean>('countInstallSent')) === true,
      lastActiveWeek: await getMeta<string>('countActiveWeek'),
    },
    __APP_VERSION__,
    week,
  );
  for (const ev of events) {
    try {
      // text/plain and no-cors keep this a simple request: no preflight, no cookies.
      await fetch(__COUNT_URL__, { method: 'POST', mode: 'no-cors', credentials: 'omit', body: JSON.stringify(ev), headers: { 'Content-Type': 'text/plain' } });
    } catch {
      return; // no network after all: try again next time the app opens
    }
    if (ev.e === 'install') await setMeta('countInstallSent', true);
    else await setMeta('countActiveWeek', week);
  }
}
