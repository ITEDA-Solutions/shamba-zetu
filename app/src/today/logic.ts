import type { MILK_SESSIONS } from '../records/types';

type Session = (typeof MILK_SESSIONS)[number];

/** Days since an ISO time, or null if it never happened. */
export function daysSince(iso: string | undefined, now = new Date()): number | null {
  if (!iso) return null;
  return Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 86_400_000));
}

/**
 * The milking the farmer most likely wants to record now: the first of morning
 * and evening not saved yet today, or by the clock once both are in.
 */
export function nextSession(hour: number, saved: Set<Session>): Session {
  if (!saved.has('Morning') && hour < 15) return 'Morning';
  if (!saved.has('Evening') && hour >= 15) return 'Evening';
  if (!saved.has('Morning')) return 'Morning';
  if (!saved.has('Evening')) return 'Evening';
  return hour < 11 ? 'Morning' : hour < 15 ? 'Afternoon' : 'Evening';
}

/** Whole-number percent change from last week to this week, or null when last week had nothing. */
export function weekChange(thisWeek: number, lastWeek: number): number | null {
  if (lastWeek <= 0) return null;
  return Math.round(((thisWeek - lastWeek) / lastWeek) * 100);
}
