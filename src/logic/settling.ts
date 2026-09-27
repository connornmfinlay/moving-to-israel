import { daysUntil } from './dates';

export const SETTLING_IN_DAYS = 100;

/** Day number since the move (moving day = Day 1); null before the move or for a missing/invalid date. */
export function settlingDay(moveDate: string | null | undefined, now: Date = new Date()): number | null {
  const days = daysUntil(moveDate, now);
  return days === null || days > 0 ? null : 1 - days;
}

/** True from Day 1 to Day 100 inclusive. */
export function isSettlingIn(moveDate: string | null | undefined, now: Date = new Date()): boolean {
  const day = settlingDay(moveDate, now);
  return day !== null && day <= SETTLING_IN_DAYS;
}
