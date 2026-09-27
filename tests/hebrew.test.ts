import { HEBREW_TOPICS, PHRASES } from '../src/hebrew/phrases';
import { currentTopics, phraseOfTheDay } from '../src/logic/hebrew';

const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h);

describe('Hebrew phrases', () => {
  it('has 8-12 well-formed phrases per topic with unique ids', () => {
    const ids = HEBREW_TOPICS.flatMap((topic) => PHRASES[topic].map((phrase) => phrase.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const topic of HEBREW_TOPICS) {
      expect(PHRASES[topic].length).toBeGreaterThanOrEqual(8);
      expect(PHRASES[topic].length).toBeLessThanOrEqual(12);
      for (const phrase of PHRASES[topic]) {
        expect(phrase.hebrew).toMatch(/[֐-׿]/);
        expect(phrase.transliteration).not.toBe('');
        expect(phrase.english).not.toBe('');
      }
    }
  });
});

describe('currentTopics', () => {
  const now = at(2027, 1, 10);

  it('before the move follows open task categories in topic order', () => {
    expect(currentTopics('2027-03-01', ['money', 'packing', 'housing', 'money'], now))
      .toEqual(['apartment-hunting', 'banking']);
    expect(currentTopics('2027-03-01', ['immigration'], now)).toEqual(['bureaucracy']);
  });

  it('falls back to conversation when no open category matches or there is no move date', () => {
    expect(currentTopics('2027-03-01', ['packing'], now)).toEqual(['conversation']);
    expect(currentTopics(null, [], now)).toEqual(['conversation']);
    expect(currentTopics(null, ['housing'], now)).toEqual(['apartment-hunting']);
  });

  it('from moving day on shifts to everyday topics regardless of tasks', () => {
    const arrived = ['shopping', 'transport', 'health', 'conversation'];
    expect(currentTopics('2027-01-10', ['housing'], now)).toEqual(arrived);
    expect(currentTopics('2026-12-01', [], now)).toEqual(arrived);
  });
});

describe('phraseOfTheDay', () => {
  it('is stable within a local day and changes the next day', () => {
    const topics = currentTopics('2026-12-01', [], at(2027, 1, 10));
    const morning = phraseOfTheDay(topics, at(2027, 1, 10, 0));
    expect(phraseOfTheDay(topics, at(2027, 1, 10, 23))).toEqual(morning);
    expect(phraseOfTheDay(topics, at(2027, 1, 11, 0))).not.toEqual(morning);
  });

  it('only picks from the given topics', () => {
    for (let d = 1; d <= 20; d += 1) {
      expect(PHRASES.banking).toContain(phraseOfTheDay(['banking'], at(2027, 2, d)));
    }
    expect(PHRASES.conversation).toContain(phraseOfTheDay([], at(2027, 2, 1)));
  });
});
