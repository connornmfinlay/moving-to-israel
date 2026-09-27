import { daysUntil, isCalendarDate } from './dates';

export type MilestoneKey = 'three-months' | 'one-month' | 'one-week' | 'moving-day' | 'first-month';

export type Milestone = {
  key: MilestoneKey;
  label: string;
  /** Local calendar date, YYYY-MM-DD. */
  date: string;
  /** 'done' once the milestone day has arrived. */
  state: 'done' | 'upcoming';
};

const pad = (n: number) => String(n).padStart(2, '0');

/** Shifts a calendar date by months (clamping to month end) and days. */
function shift(year: number, month: number, day: number, months: number, days: number): string {
  const target = new Date(Date.UTC(year, month - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay) + days);
  return `${target.getUTCFullYear()}-${pad(target.getUTCMonth() + 1)}-${pad(target.getUTCDate())}`;
}

/** Shifts a YYYY-MM-DD date by months (clamping to month end), then days; null if the date is invalid. */
export function shiftDate(date: string | null | undefined, months: number, days: number): string | null {
  if (!isCalendarDate(date)) return null;
  const [year, month, day] = date.split('-').map(Number);
  return shift(year, month, day, months, days);
}

const DEFINITIONS: { key: MilestoneKey; label: string; months: number; days: number }[] = [
  { key: 'three-months', label: '3 months to go', months: -3, days: 0 },
  { key: 'one-month', label: '1 month to go', months: -1, days: 0 },
  { key: 'one-week', label: '1 week to go', months: 0, days: -7 },
  { key: 'moving-day', label: 'Moving day', months: 0, days: 0 },
  { key: 'first-month', label: 'First month in Israel', months: 1, days: 0 },
];

/** Milestones derived from the move date, in chronological order; empty if the date is missing or invalid. */
export function milestonesFor(moveDate: string | null | undefined, now: Date = new Date()): Milestone[] {
  const match = moveDate ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(moveDate) : null;
  if (!match || daysUntil(moveDate, now) === null) return [];
  const [year, month, day] = match.slice(1).map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31) return [];
  return DEFINITIONS.map(({ key, label, months, days }) => {
    const date = shift(year, month, day, months, days);
    const until = daysUntil(date, now) ?? 0;
    return { key, label, date, state: until <= 0 ? 'done' : 'upcoming' };
  });
}

/** Local time of day (24h) at which milestone notifications fire. */
export const MILESTONE_NOTIFY_HOUR = 9;

/** UTC ISO timestamp for a milestone's notification: MILESTONE_NOTIFY_HOUR local time on its date. */
export function milestoneNotifyAt(milestone: Pick<Milestone, 'date'>): string {
  const [year, month, day] = milestone.date.split('-').map(Number);
  return new Date(year, month - 1, day, MILESTONE_NOTIFY_HOUR, 0).toISOString();
}
