import { daysUntil, isCalendarDate } from './dates';

export type ProgressTask = { deadline: string | null; done: boolean };

/** Percentage of tasks done, rounded to a whole number; 0 when there are no tasks. */
export function percentReady(tasks: readonly ProgressTask[]): number {
  if (tasks.length === 0) return 0;
  const done = tasks.filter((task) => task.done).length;
  return Math.round((done / tasks.length) * 100);
}

/** Compare by deadline ascending; tasks without a valid deadline sort last. */
function byDeadline(a: ProgressTask, b: ProgressTask): number {
  const da = isCalendarDate(a.deadline) ? a.deadline : null;
  const db = isCalendarDate(b.deadline) ? b.deadline : null;
  if (da === db) return 0;
  if (da === null) return 1;
  if (db === null) return -1;
  return da < db ? -1 : 1;
}

/** The first `n` open tasks by deadline (overdue first, undated last). */
export function nextUp<T extends ProgressTask>(tasks: readonly T[], n: number): T[] {
  if (n <= 0) return [];
  return tasks
    .filter((task) => !task.done)
    .sort(byDeadline)
    .slice(0, n);
}

/**
 * Open tasks due within the next 7 calendar days (today through today + 6),
 * including overdue tasks since they still need doing this week. Sorted by deadline.
 */
export function tasksThisWeek<T extends ProgressTask>(tasks: readonly T[], now: Date = new Date()): T[] {
  return tasks
    .filter((task) => {
      if (task.done) return false;
      const days = daysUntil(task.deadline, now);
      return days !== null && days <= 6;
    })
    .sort(byDeadline);
}
