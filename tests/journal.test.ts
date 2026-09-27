import { JOURNAL_PROMPTS, storyTimeline } from '../src/logic/journal';

const entry = (id: number, date: string, title = `Entry ${id}`) => ({ id, date, title, body: null });

describe('storyTimeline', () => {
  it('groups entries into chronological months ordered by date then id', () => {
    const story = storyTimeline(
      [entry(3, '2027-03-12'), entry(1, '2027-01-30'), entry(4, '2027-03-02'),
        entry(2, '2027-03-02'), entry(5, '2026-12-31')],
      null,
    );
    expect(story.map((month) => month.month))
      .toEqual(['December 2026', 'January 2027', 'March 2027']);
    expect(story[2].entries.map((item) => item.entry.id)).toEqual([2, 4, 3]);
  });

  it('labels entries relative to the move date', () => {
    const story = storyTimeline(
      [entry(1, '2027-02-26'), entry(2, '2027-03-09'), entry(3, '2027-03-10'),
        entry(4, '2027-03-11'), entry(5, '2027-03-13')],
      '2027-03-10',
    );
    expect(story.flatMap((month) => month.entries.map((item) => item.relativeLabel))).toEqual([
      '12 days before the move', '1 day before the move', 'Moving day', '1 day in Israel',
      '3 days in Israel',
    ]);
  });

  it('labels across a DST change by calendar days', () => {
    const [month] = storyTimeline([entry(1, '2027-03-01')], '2027-04-05');
    expect(month.entries[0].relativeLabel).toBe('35 days before the move');
  });

  it('omits labels without a valid move date', () => {
    for (const moveDate of [null, undefined, '', '2027-02-30']) {
      const [month] = storyTimeline([entry(1, '2027-03-01')], moveDate);
      expect(month.entries[0].relativeLabel).toBeNull();
    }
  });

  it('returns no months for no entries and skips invalid dates', () => {
    expect(storyTimeline([], '2027-03-10')).toEqual([]);
    expect(storyTimeline([entry(1, 'someday')], '2027-03-10')).toEqual([]);
  });

  it('does not mutate the input', () => {
    const entries = [entry(2, '2027-03-02'), entry(1, '2027-01-01')];
    storyTimeline(entries, null);
    expect(entries.map((item) => item.id)).toEqual([2, 1]);
  });
});

describe('JOURNAL_PROMPTS', () => {
  it('suggests the key moving moments', () => {
    expect(JOURNAL_PROMPTS).toEqual([
      'Got my flight', 'Found an apartment', 'Shipped my things', 'Said goodbye', 'Landed',
      'Got the keys', 'First Shabbat', 'Opened a bank account',
    ]);
  });
});
