// Pure rules for the opt-in user count. No network here; see count.ts and docs/counting.md.

/** ISO week like 2026-W52, so a phone counts as active at most once a week. */
export function isoWeek(d: Date): string {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const year = t.getUTCFullYear();
  const week = Math.ceil(((t.getTime() - Date.UTC(year, 0, 1)) / 86_400_000 + 1) / 7);
  return `${year}-W${String(week).padStart(2, '0')}`;
}

export interface CountState {
  configured: boolean; // a receiver address was set at build time
  consent: boolean | null; // the farmer's answer; null if not asked
  standalone: boolean; // opened from the home-screen icon
  installSent: boolean;
  lastActiveWeek: string | undefined;
}

export type CountEvent = { e: 'install' | 'active'; v: string; w: string };

/** The messages to send now, if any. Nothing at all unless the farmer said yes. */
export function eventsToSend(s: CountState, version: string, week: string): CountEvent[] {
  if (!s.configured || s.consent !== true) return [];
  const out: CountEvent[] = [];
  if (s.standalone && !s.installSent) out.push({ e: 'install', v: version, w: week });
  if (s.lastActiveWeek !== week) out.push({ e: 'active', v: version, w: week });
  return out;
}
