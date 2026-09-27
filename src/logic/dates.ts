// Calendar dates are YYYY-MM-DD strings interpreted in the device's local time zone.

const MS_PER_DAY = 86_400_000;

/** Day number for a local calendar date; DST-safe because it goes through UTC. */
function dayNumber(year: number, monthIndex: number, day: number): number {
  return Date.UTC(year, monthIndex, day) / MS_PER_DAY;
}

function parseDay(date: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  const valid =
    utc.getUTCFullYear() === year && utc.getUTCMonth() === month - 1 && utc.getUTCDate() === day;
  return valid ? dayNumber(year, month - 1, day) : null;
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

const pad = (n: number) => String(n).padStart(2, '0');

/** Parses local "YYYY-MM-DD HH:MM" into a UTC ISO 8601 timestamp; null if invalid. */
export function parseLocalDateTime(input: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/.exec(input.trim());
  if (!match) return null;
  const [year, month, day, hour, minute] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day, hour, minute);
  const roundTrips =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day &&
    date.getHours() === hour &&
    date.getMinutes() === minute;
  return roundTrips ? date.toISOString() : null;
}

/** Formats a UTC ISO 8601 timestamp as local "YYYY-MM-DD HH:MM"; empty string if missing or invalid. */
export function formatLocalDateTime(iso: string | null | undefined): string {
  const date = iso ? new Date(iso) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/**
 * Moves a reminder timestamp by the same number of calendar days a deadline moved,
 * keeping its local time of day. Unchanged when either deadline is missing or invalid.
 */
export function shiftReminder(reminderAt: string, from: string | null, to: string): string {
  const a = from ? parseDay(from) : null;
  const b = parseDay(to);
  const at = new Date(reminderAt);
  if (a === null || b === null || Number.isNaN(at.getTime())) return reminderAt;
  at.setDate(at.getDate() + (b - a));
  return at.toISOString();
}
