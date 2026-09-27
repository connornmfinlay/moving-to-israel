import { shiftDate } from '../src/logic/milestones';
import { assignToPhases, timelinePhases } from '../src/logic/timeline';

const now = new Date(2027, 0, 1, 12);
const span = (phases: ReturnType<typeof timelinePhases>) =>
  phases.map((p) => `${p.key}:${p.start}..${p.end}`);

describe('shiftDate', () => {
  it('clamps to month end and rejects invalid dates', () => {
    expect(shiftDate('2027-05-31', -3, 0)).toBe('2027-02-28');
    expect(shiftDate('2027-03-01', 0, -1)).toBe('2027-02-28');
    expect(shiftDate('2027-02-30', 0, 0)).toBeNull();
    expect(shiftDate(null, 0, 0)).toBeNull();
  });
});

describe('timelinePhases', () => {
  it('returns empty for a missing or invalid move date', () => {
    expect(timelinePhases(null, now)).toEqual([]);
    expect(timelinePhases('', now)).toEqual([]);
    expect(timelinePhases('2027-13-01', now)).toEqual([]);
    expect(timelinePhases('2027-02-30', now)).toEqual([]);
  });

  it('builds contiguous phases around a month-end move date', () => {
    expect(span(timelinePhases('2027-05-31', now))).toEqual([
      'now:2027-01-01..2027-02-27',
      'three-months:2027-02-28..2027-04-29',
      'one-month:2027-04-30..2027-05-16',
      'two-weeks:2027-05-17..2027-05-23',
      'final-week:2027-05-24..2027-05-30',
      'moving-day:2027-05-31..2027-05-31',
      'week-1:2027-06-01..2027-06-07',
      'month-1:2027-06-08..2027-06-29',
      'months-2-3:2027-06-30..2027-08-30',
    ]);
  });

  it('has no gaps or overlaps across a year boundary', () => {
    const phases = timelinePhases('2027-01-31', new Date(2026, 5, 1));
    for (let i = 1; i < phases.length; i++) {
      expect(shiftDate(phases[i - 1].end, 0, 1)).toBe(phases[i].start);
    }
    expect(phases[1].start).toBe('2026-10-31');
    expect(phases[7].start).toBe('2027-02-08');
    expect(phases[8]).toMatchObject({ start: '2027-02-28', end: '2027-04-29' });
  });

  it('marks exactly one current phase', () => {
    const states = (move: string) => timelinePhases(move, now).map((p) => `${p.key}:${p.state}`);
    expect(states('2027-06-01').filter((s) => s.endsWith('current'))).toEqual(['now:current']);
    expect(states('2027-01-05')).toContain('final-week:current');
    expect(states('2027-01-01')).toContain('moving-day:current');
    expect(states('2026-12-25')).toContain('week-1:current');
    const early = timelinePhases('2027-01-05', now);
    expect(early.slice(0, 4).every((p) => p.state === 'past')).toBe(true);
    expect(early.slice(5).every((p) => p.state === 'future')).toBe(true);
  });

  it('keeps the Now phase valid once it has passed', () => {
    const [first] = timelinePhases('2027-02-15', now);
    expect(first).toEqual({ key: 'now', label: 'Now', start: '2026-11-14', end: '2026-11-14', state: 'past' });
  });

  it('marks every phase past after month 3', () => {
    expect(timelinePhases('2026-06-01', now).every((p) => p.state === 'past')).toBe(true);
  });
});

describe('assignToPhases', () => {
  const phases = timelinePhases('2027-05-31', now);
  const keyOf = (result: ReturnType<typeof assignToPhases>, id: string) =>
    result.phases.find((g) => g.tasks.some((t) => (t as { id: string }).id === id))?.phase.key;

  it('places tasks in the phase containing their deadline, inclusive of boundaries', () => {
    const tasks = [
      { id: 'a', deadline: '2027-02-27', done: false },
      { id: 'b', deadline: '2027-02-28', done: false },
      { id: 'c', deadline: '2027-05-31', done: false },
      { id: 'd', deadline: '2027-06-29', done: false },
      { id: 'e', deadline: '2027-12-01', done: false },
    ];
    const result = assignToPhases(phases, tasks, now);
    expect(['a', 'b', 'c', 'd', 'e'].map((id) => keyOf(result, id))).toEqual([
      'now',
      'three-months',
      'moving-day',
      'month-1',
      'months-2-3',
    ]);
  });

  it('groups undated and invalid-deadline tasks as unscheduled', () => {
    const tasks = [
      { id: 'u1', deadline: null, done: false },
      { id: 'u2', deadline: 'soon', done: false },
      { id: 'u3', done: true },
    ];
    const result = assignToPhases(phases, tasks, now);
    expect(result.unscheduled.map((t) => t.id)).toEqual(['u1', 'u2', 'u3']);
    expect(result.phases.every((g) => g.tasks.length === 0)).toBe(true);
  });

  it('moves overdue open tasks to the current phase but leaves done ones in place', () => {
    const later = new Date(2027, 4, 20);
    const current = timelinePhases('2027-05-31', later);
    const tasks = [
      { id: 'late', deadline: '2027-03-01', done: false },
      { id: 'finished', deadline: '2027-03-01', done: true },
    ];
    const result = assignToPhases(current, tasks, later);
    expect(keyOf(result, 'late')).toBe('two-weeks');
    expect(keyOf(result, 'finished')).toBe('three-months');
  });

  it('sends overdue tasks to the last phase once the timeline is over', () => {
    const past = timelinePhases('2026-06-01', now);
    const result = assignToPhases(past, [{ id: 'x', deadline: '2026-05-01', done: false }], now);
    expect(keyOf(result, 'x')).toBe('months-2-3');
  });

  it('treats every task as unscheduled without phases', () => {
    const result = assignToPhases([], [{ id: 'x', deadline: '2027-01-01' }], now);
    expect(result).toEqual({ phases: [], unscheduled: [{ id: 'x', deadline: '2027-01-01' }] });
  });
});
