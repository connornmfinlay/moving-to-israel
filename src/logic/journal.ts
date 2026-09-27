import { daysUntil, isCalendarDate } from './dates';

/** Suggested moments to prompt the user's moving journal. */
export const JOURNAL_PROMPTS = [
  'Got my flight',
  'Found an apartment',
  'Shipped my things',
  'Said goodbye',
  'Landed',
  'Got the keys',
  'First Shabbat',
  'Opened a bank account',
] as const;

export interface StoryEntry<T> {
  entry: T;
  /** Position relative to the move date, or null when there is no valid move date. */
  relativeLabel: string | null;
}

export interface StoryMonth<T> {
  /** e.g. "March 2027" */
  month: string;
  entries: StoryEntry<T>[];
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const plural = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;

function relativeLabel(date: string, moveDay: Date | null): string | null {
  if (!moveDay) return null;
  const offset = daysUntil(date, moveDay);
  if (offset === null) return null;
  if (offset === 0) return 'Moving day';
  return offset < 0 ? `${plural(-offset)} before the move` : `${plural(offset)} in Israel`;
}

function localDay(date: string | null | undefined): Date | null {
  if (!isCalendarDate(date)) return null;
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Groups journal entries into chronological months, ordered by date then id,
 * labelling each relative to the move date. Entries with invalid dates are skipped.
 */
export function storyTimeline<T extends { id: number; date: string }>(
  entries: readonly T[],
  moveDate: string | null | undefined,
): StoryMonth<T>[] {
  const moveDay = localDay(moveDate);
  const sorted = entries
    .filter((entry) => isCalendarDate(entry.date))
    .sort((a, b) => (a.date === b.date ? a.id - b.id : a.date < b.date ? -1 : 1));

  const months: StoryMonth<T>[] = [];
  for (const entry of sorted) {
    const [year, month] = entry.date.split('-').map(Number);
    const label = `${MONTHS[month - 1]} ${year}`;
    let group = months[months.length - 1];
    if (group?.month !== label) {
      group = { month: label, entries: [] };
      months.push(group);
    }
    group.entries.push({ entry, relativeLabel: relativeLabel(entry.date, moveDay) });
  }
  return months;
}
