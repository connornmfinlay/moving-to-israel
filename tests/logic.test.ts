/** @jest-environment node */
import {
  daysUntil,
  formatLocalDateTime,
  isCalendarDate,
  isOverdue,
  parseLocalDateTime,
} from '../src/logic/dates';
import { nextUp, percentReady, tasksThisWeek, type ProgressTask } from '../src/logic/progress';

// Local noon, 2026-09-25 (a Friday).
const now = new Date(2026, 8, 25, 12, 0, 0);

type T = ProgressTask & { id: number };
const task = (id: number, deadline: string | null, done = false): T => ({ id, deadline, done });
const ids = (list: T[]) => list.map((t) => t.id);

describe('daysUntil', () => {
  it('counts whole calendar days ahead', () => {
    expect(daysUntil('2026-09-26', now)).toBe(1);
    expect(daysUntil('2026-12-25', now)).toBe(91);
  });

  it('is 0 for today regardless of time of day', () => {
    expect(daysUntil('2026-09-25', new Date(2026, 8, 25, 0, 0, 1))).toBe(0);
    expect(daysUntil('2026-09-25', new Date(2026, 8, 25, 23, 59, 59))).toBe(0);
  });

  it('is negative for past dates', () => {
    expect(daysUntil('2026-09-20', now)).toBe(-5);
  });

  it('returns null for missing or invalid dates', () => {
    expect(daysUntil(null, now)).toBeNull();
    expect(daysUntil('', now)).toBeNull();
    expect(daysUntil('25/09/2026', now)).toBeNull();
  });

  it('rejects impossible calendar dates instead of rolling over', () => {
    expect(daysUntil('2027-02-31', now)).toBeNull();
    expect(daysUntil('2027-13-45', now)).toBeNull();
    expect(isCalendarDate('2027-02-31')).toBe(false);
    expect(isCalendarDate('2028-02-29')).toBe(true);
    expect(isOverdue('2026-02-30', now)).toBe(false);
  });
});

describe('isOverdue', () => {
  it('is true only for dates before today', () => {
    expect(isOverdue('2026-09-24', now)).toBe(true);
    expect(isOverdue('2026-09-25', now)).toBe(false);
    expect(isOverdue('2026-09-26', now)).toBe(false);
    expect(isOverdue(null, now)).toBe(false);
  });
});

describe('percentReady', () => {
  it('is 0 with no tasks', () => {
    expect(percentReady([])).toBe(0);
  });

  it('rounds the done fraction', () => {
    expect(percentReady([task(1, null, true), task(2, null), task(3, null)])).toBe(33);
    expect(percentReady([task(1, null, true), task(2, null, true)])).toBe(100);
  });
});

describe('nextUp', () => {
  const tasks = [
    task(1, null),
    task(2, '2026-10-10'),
    task(3, '2026-09-01'), // overdue
    task(4, '2026-09-30', true), // done
    task(5, '2026-09-28'),
  ];

  it('returns open tasks by deadline, overdue first and undated last', () => {
    expect(ids(nextUp(tasks, 10))).toEqual([3, 5, 2, 1]);
  });

  it('limits to n and handles n <= 0', () => {
    expect(ids(nextUp(tasks, 2))).toEqual([3, 5]);
    expect(nextUp(tasks, 0)).toEqual([]);
  });

  it('does not mutate the input', () => {
    const copy = [...tasks];
    nextUp(tasks, 3);
    expect(tasks).toEqual(copy);
  });
});

describe('tasksThisWeek', () => {
  it('includes open tasks due today through six days ahead, plus overdue', () => {
    const tasks = [
      task(1, '2026-09-25'), // today
      task(2, '2026-10-01'), // +6
      task(3, '2026-10-02'), // +7, excluded
      task(4, '2026-09-20'), // overdue, included
      task(5, '2026-09-27', true), // done, excluded
      task(6, null), // undated, excluded
    ];
    expect(ids(tasksThisWeek(tasks, now))).toEqual([4, 1, 2]);
  });
});

describe('local date-time reminders', () => {
  it('round-trips local "YYYY-MM-DD HH:MM" through UTC ISO', () => {
    const iso = parseLocalDateTime(' 2026-10-01 09:30 ');
    expect(iso).toBe(new Date(2026, 9, 1, 9, 30).toISOString());
    expect(formatLocalDateTime(iso)).toBe('2026-10-01 09:30');
  });

  it('rejects malformed or impossible values', () => {
    for (const bad of ['', '2026-10-01', '2026-13-01 09:00', '2026-02-30 09:00', '2026-10-01 25:00', '2026-10-01 9:00']) {
      expect(parseLocalDateTime(bad)).toBeNull();
    }
    expect(formatLocalDateTime(null)).toBe('');
    expect(formatLocalDateTime('nope')).toBe('');
  });
});
