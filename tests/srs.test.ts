import { addDays, dueItems, INTERVALS, isLearned, review, reviewsDue, streak, type SrsState } from '../src/logic/srs';

const today = '2027-03-10';
const state = (box: number, dueDate: string, extra: Partial<SrsState> = {}): SrsState =>
  ({ box, dueDate, correct: 0, wrong: 0, lastReviewedAt: null, ...extra });

describe('addDays', () => {
  it('crosses month and year boundaries', () => {
    expect(addDays('2027-02-27', 3)).toBe('2027-03-02');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
  });
});

describe('review', () => {
  it('schedules a new item by grade', () => {
    expect(review(null, 'again', today)).toEqual(
      { box: 0, dueDate: today, correct: 0, wrong: 1, lastReviewedAt: today });
    expect(review(null, 'hard', today)).toMatchObject({ box: 0, dueDate: today, correct: 1 });
    expect(review(null, 'good', today)).toMatchObject({ box: 1, dueDate: '2027-03-11', correct: 1, wrong: 0 });
    expect(review(null, 'easy', today)).toMatchObject({ box: 2, dueDate: '2027-03-13' });
  });

  it('moves boxes up and down with the interval ladder', () => {
    const mid = state(3, today, { correct: 4, wrong: 1 });
    expect(review(mid, 'good', today)).toEqual(
      { box: 4, dueDate: addDays(today, INTERVALS[4]), correct: 5, wrong: 1, lastReviewedAt: today });
    expect(review(mid, 'easy', today)).toMatchObject({ box: 5, dueDate: addDays(today, 30) });
    expect(review(mid, 'hard', today)).toMatchObject({ box: 2, dueDate: addDays(today, 3), correct: 5 });
    expect(review(mid, 'again', today)).toMatchObject({ box: 0, dueDate: today, correct: 4, wrong: 2 });
  });

  it('caps at the top box', () => {
    expect(review(state(5, today), 'easy', today)).toMatchObject({ box: 5, dueDate: addDays(today, 30) });
    expect(review(state(4, today), 'easy', today).box).toBe(5);
  });
});

describe('isLearned', () => {
  it('counts box 3 and up as learned', () => {
    expect(isLearned(null)).toBe(false);
    expect(isLearned(state(2, today))).toBe(false);
    expect(isLearned(state(3, today))).toBe(true);
    expect(isLearned(state(5, today))).toBe(true);
  });
});

describe('dueItems', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
  const rows = [
    { itemId: 'b', ...state(2, '2027-03-10') },
    { itemId: 'c', ...state(1, '2027-03-05') },
    { itemId: 'd', ...state(4, '2027-03-20') },
    { itemId: 'e', ...state(0, '2027-03-10') },
    { itemId: 'gone', ...state(0, '2027-03-01') },
  ];

  it('puts most overdue first, then new items in catalogue order', () => {
    expect(dueItems(ids, rows, today, { newPerDay: 10, maxReviews: 10 }))
      .toEqual(['c', 'e', 'b', 'a', 'f', 'g']);
  });

  it('limits reviews and new items separately', () => {
    expect(dueItems(ids, rows, today, { newPerDay: 1, maxReviews: 2 })).toEqual(['c', 'e', 'a']);
    expect(dueItems(ids, rows, today, { newPerDay: 0, maxReviews: 0 })).toEqual([]);
  });

  it('skips items not yet due and ids no longer in the catalogue', () => {
    const queue = dueItems(ids, rows, today, { newPerDay: 0, maxReviews: 10 });
    expect(queue).not.toContain('d');
    expect(queue).not.toContain('gone');
  });
});

describe('reviewsDue', () => {
  it('counts rows due today or earlier', () => {
    const rows = [{ dueDate: '2026-09-01' }, { dueDate: '2026-09-10' }, { dueDate: '2026-09-11' }];
    expect(reviewsDue(rows, '2026-09-10')).toBe(2);
    expect(reviewsDue([], '2026-09-10')).toBe(0);
  });
});

describe('streak', () => {
  const day = (date: string, reviews = 0, typingChars = 0) => ({ date, reviews, typingChars });

  it('is zero without activity', () => {
    expect(streak([], today)).toEqual({ current: 0, longest: 0 });
    expect(streak([day(today, 0, 0)], today)).toEqual({ current: 0, longest: 0 });
  });

  it('counts consecutive days ending today, from reviews or typing', () => {
    const rows = [day('2027-03-08', 3), day('2027-03-09', 0, 40), day(today, 1)];
    expect(streak(rows, today)).toEqual({ current: 3, longest: 3 });
  });

  it('keeps the streak alive when today is not yet practised', () => {
    const rows = [day('2027-03-08', 3), day('2027-03-09', 2)];
    expect(streak(rows, today)).toEqual({ current: 2, longest: 2 });
  });

  it('breaks on gaps and tracks the longest run', () => {
    const rows = [
      day('2027-02-26', 1), day('2027-02-27', 1), day('2027-02-28', 1), day('2027-03-01', 1),
      day('2027-03-03', 1), day('2027-03-07', 1), day('2027-03-08', 0, 0),
    ];
    expect(streak(rows, today)).toEqual({ current: 0, longest: 4 });
    expect(streak([...rows, day(today, 2)], today)).toEqual({ current: 1, longest: 4 });
  });
});
