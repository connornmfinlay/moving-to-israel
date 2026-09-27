import { isCalendarDate, isOverdue } from './dates';
import { shiftDate } from './milestones';

export type TimelinePhaseKey =
  | 'now'
  | 'three-months'
  | 'one-month'
  | 'two-weeks'
  | 'final-week'
  | 'moving-day'
  | 'week-1'
  | 'month-1'
  | 'months-2-3';

export type TimelinePhase = {
  key: TimelinePhaseKey;
  label: string;
  /** Local calendar dates, YYYY-MM-DD, both inclusive. */
  start: string;
  end: string;
  state: 'past' | 'current' | 'future';
};

/** Each phase starts at this offset from the move date and ends the day before the next one starts. */
const DEFINITIONS: { key: TimelinePhaseKey; label: string; months: number; days: number }[] = [
  { key: 'three-months', label: '3 months to go', months: -3, days: 0 },
  { key: 'one-month', label: '1 month to go', months: -1, days: 0 },
  { key: 'two-weeks', label: '2 weeks to go', months: 0, days: -14 },
  { key: 'final-week', label: 'Final week', months: 0, days: -7 },
  { key: 'moving-day', label: 'Moving day', months: 0, days: 0 },
  { key: 'week-1', label: 'Week 1', months: 0, days: 1 },
  { key: 'month-1', label: 'Month 1', months: 0, days: 8 },
  { key: 'months-2-3', label: 'Months 2–3', months: 1, days: 0 },
];

const pad = (n: number) => String(n).padStart(2, '0');

function localDay(now: Date): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const dayBefore = (date: string) => shiftDate(date, 0, -1) as string;

/**
 * Contiguous, ordered moving-timeline phases around the move date; empty if the date is missing or invalid.
 * The open-ended "Now" phase starts today (or on its last day, once that has passed).
 */
export function timelinePhases(moveDate: string | null | undefined, now: Date = new Date()): TimelinePhase[] {
  if (!isCalendarDate(moveDate)) return [];
  const today = localDay(now);
  const starts = DEFINITIONS.map(({ months, days }) => shiftDate(moveDate, months, days) as string);
  const finalEnd = dayBefore(shiftDate(moveDate, 3, 0) as string);
  const firstEnd = dayBefore(starts[0]);
  const ranges = [
    { key: 'now' as const, label: 'Now', start: today < firstEnd ? today : firstEnd, end: firstEnd },
    ...DEFINITIONS.map(({ key, label }, i) => ({
      key,
      label,
      start: starts[i],
      end: i + 1 < starts.length ? dayBefore(starts[i + 1]) : finalEnd,
    })),
  ];
  return ranges.map((range) => ({
    ...range,
    state: range.end < today ? 'past' : range.start > today ? 'future' : 'current',
  }));
}

export type AssignableTask = { deadline?: string | null; done?: boolean | null };

export type TimelineAssignment<T> = {
  phases: { phase: TimelinePhase; tasks: T[] }[];
  /** Tasks with no (valid) deadline. */
  unscheduled: T[];
};

/**
 * Groups tasks by the phase containing their deadline. Overdue open tasks go to the current phase;
 * deadlines outside the timeline go to the nearest end phase.
 */
export function assignToPhases<T extends AssignableTask>(
  phases: TimelinePhase[],
  tasks: T[],
  now: Date = new Date(),
): TimelineAssignment<T> {
  const groups = phases.map((phase) => ({ phase, tasks: [] as T[] }));
  const unscheduled: T[] = [];
  const current = groups.find((g) => g.phase.state === 'current') ?? groups[groups.length - 1];
  for (const task of tasks) {
    const deadline = task.deadline;
    if (!groups.length || !isCalendarDate(deadline)) {
      unscheduled.push(task);
      continue;
    }
    if (!task.done && isOverdue(deadline, now)) {
      current.tasks.push(task);
      continue;
    }
    const target =
      groups.find((g) => deadline >= g.phase.start && deadline <= g.phase.end) ??
      (deadline < groups[0].phase.start ? groups[0] : groups[groups.length - 1]);
    target.tasks.push(task);
  }
  return { phases: groups, unscheduled };
}
