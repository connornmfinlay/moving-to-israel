// Leitner-style spaced repetition for Hebrew items. Pure: dates are local YYYY-MM-DD strings.

export type Grade = 'again' | 'hard' | 'good' | 'easy';

/** Scheduling state of one item; a `hebrew_progress` row without its id. */
export interface SrsState {
  box: number;
  dueDate: string;
  correct: number;
  wrong: number;
  lastReviewedAt: string | null;
}

/** Days until the next review, indexed by box 0-5. */
export const INTERVALS = [0, 1, 3, 7, 14, 30] as const;
export const MAX_BOX = INTERVALS.length - 1;
export const LEARNED_BOX = 3;

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + days));
  return next.toISOString().slice(0, 10);
}

const clampBox = (box: number) => Math.max(0, Math.min(MAX_BOX, box));

/**
 * Applies one review: again resets to box 0 (due today), hard drops a box,
 * good climbs one, easy climbs two. Only "again" counts as wrong.
 */
export function review(progress: SrsState | null, grade: Grade, today: string): SrsState {
  const box = progress?.box ?? 0;
  const correct = progress?.correct ?? 0;
  const wrong = progress?.wrong ?? 0;
  const step = { again: -Infinity, hard: -1, good: 1, easy: 2 }[grade];
  const nextBox = clampBox(box + step);
  return {
    box: nextBox,
    dueDate: addDays(today, INTERVALS[nextBox]),
    correct: grade === 'again' ? correct : correct + 1,
    wrong: grade === 'again' ? wrong + 1 : wrong,
    lastReviewedAt: today,
  };
}

export function isLearned(progress: Pick<SrsState, 'box'> | null | undefined): boolean {
  return (progress?.box ?? 0) >= LEARNED_BOX;
}

export interface QueueLimits {
  newPerDay: number;
  maxReviews: number;
}

/**
 * Today's study queue: due items (most overdue first, then lower boxes, then catalogue order),
 * capped at maxReviews, followed by never-seen items in catalogue order, capped at newPerDay.
 * Progress rows for ids no longer in `allIds` are ignored.
 */
export function dueItems(
  allIds: readonly string[],
  progressRows: readonly (Pick<SrsState, 'box' | 'dueDate'> & { itemId: string })[],
  today: string,
  { newPerDay, maxReviews }: QueueLimits,
): string[] {
  const order = new Map(allIds.map((id, index) => [id, index]));
  const seen = new Set(progressRows.map((row) => row.itemId));
  const due = progressRows
    .filter((row) => order.has(row.itemId) && row.dueDate <= today)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.box - b.box
      || order.get(a.itemId)! - order.get(b.itemId)!)
    .slice(0, Math.max(0, maxReviews))
    .map((row) => row.itemId);
  const fresh = allIds.filter((id) => !seen.has(id)).slice(0, Math.max(0, newPerDay));
  return [...due, ...fresh];
}

/** Number of already-seen items due for review on or before `today` (new items not counted). */
export function reviewsDue(progressRows: readonly Pick<SrsState, 'dueDate'>[], today: string): number {
  return progressRows.filter((row) => row.dueDate <= today).length;
}

export interface ActivityDay {
  date: string;
  reviews: number;
  typingChars: number;
}

/**
 * Current and longest runs of consecutive active days. A day is active if it has reviews or typing.
 * The current streak still counts through yesterday when today has not been practised yet.
 */
export function streak(activityRows: readonly ActivityDay[], today: string): { current: number; longest: number } {
  const active = new Set(activityRows
    .filter((row) => row.reviews > 0 || row.typingChars > 0)
    .map((row) => row.date));

  let longest = 0;
  for (const date of active) {
    if (active.has(addDays(date, -1))) continue;
    let length = 1;
    while (active.has(addDays(date, length))) length += 1;
    longest = Math.max(longest, length);
  }

  let cursor = active.has(today) ? today : addDays(today, -1);
  let current = 0;
  while (active.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }
  return { current, longest };
}
