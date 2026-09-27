import { ADVENTURE_SEEDS } from '../src/settling/adventures';
import { isSettlingIn, settlingDay } from '../src/logic/settling';

const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12);

describe('settling-in day math', () => {
  const move = '2026-09-01';

  it('is null before the move and for missing or invalid dates', () => {
    expect(settlingDay(move, at(2026, 8, 31))).toBeNull();
    expect(settlingDay(null, at(2026, 9, 1))).toBeNull();
    expect(settlingDay('2026-02-30', at(2026, 9, 1))).toBeNull();
    expect(isSettlingIn(move, at(2026, 8, 31))).toBe(false);
    expect(isSettlingIn(undefined, at(2026, 9, 1))).toBe(false);
  });

  it('counts moving day as Day 1', () => {
    expect(settlingDay(move, at(2026, 9, 1))).toBe(1);
    expect(settlingDay(move, new Date(2026, 8, 1, 23, 59))).toBe(1);
    expect(isSettlingIn(move, at(2026, 9, 1))).toBe(true);
  });

  it('is settling in through Day 100 and not on Day 101', () => {
    expect(settlingDay(move, at(2026, 12, 9))).toBe(100);
    expect(isSettlingIn(move, at(2026, 12, 9))).toBe(true);
    expect(settlingDay(move, at(2026, 12, 10))).toBe(101);
    expect(isSettlingIn(move, at(2026, 12, 10))).toBe(false);
  });
});

describe('adventure seeds', () => {
  it('has 30 unique, non-empty challenges', () => {
    expect(ADVENTURE_SEEDS).toHaveLength(30);
    expect(new Set(ADVENTURE_SEEDS).size).toBe(30);
    for (const title of ADVENTURE_SEEDS) expect(title.trim()).not.toBe('');
  });
});
