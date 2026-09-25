// Calendar dates are YYYY-MM-DD strings interpreted in the device's local time zone.

const MS_PER_DAY = 86_400_000;

/** Day number for a local calendar date; DST-safe because it goes through UTC. */
function dayNumber(year: number, monthIndex: number, day: number): number {
  return Date.UTC(year, monthIndex, day) / MS_PER_DAY;
}

function parseDay(date: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return null;
  return dayNumber(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function today(now: Date): number {
  return dayNumber(now.getFullYear(), now.getMonth(), now.getDate());
}

/** Whole calendar days from `now` until `date`; negative if past, null if missing or invalid. */
export function daysUntil(date: string | null | undefined, now: Date = new Date()): number | null {
  if (!date) return null;
  const target = parseDay(date);
  return target === null ? null : target - today(now);
}

/** True when `deadline` is a valid date strictly before today. */
export function isOverdue(deadline: string | null | undefined, now: Date = new Date()): boolean {
  const days = daysUntil(deadline, now);
  return days !== null && days < 0;
}

/** True when `date` is a YYYY-MM-DD string. */
export function isCalendarDate(date: string | null | undefined): date is string {
  return !!date && parseDay(date) !== null;
}
