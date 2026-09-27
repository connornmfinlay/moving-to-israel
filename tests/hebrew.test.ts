import { HEBREW_TOPIC_INFO, HEBREW_TOPICS, PHRASES, phraseKind } from '../src/hebrew/phrases';
import { currentTopics, phraseOfTheDay } from '../src/logic/hebrew';

const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h);

describe('Hebrew phrases', () => {
  const all = HEBREW_TOPICS.flatMap((topic) => PHRASES[topic]);
  const hebrewOnly = (text: string) => {
    expect(text).toMatch(/[\u0590-\u05FF]/);
    expect(text).not.toMatch(/[A-Za-z]/);
    expect(text).not.toMatch(/[\u0591-\u05C7]/); // no nikud or cantillation
  };

  it('has unique ids across all topics and a substantial course', () => {
    const ids = all.map((phrase) => phrase.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(all.length).toBeGreaterThanOrEqual(350);
  });

  it('keeps the original topics and phrase ids', () => {
    for (const topic of ['apartment-hunting', 'banking', 'bureaucracy', 'shopping', 'transport', 'health', 'conversation'] as const) {
      expect(HEBREW_TOPICS).toContain(topic);
    }
    const ids = new Set(all.map((phrase) => phrase.id));
    for (const id of ['apt-for-rent', 'bank-account-number', 'gov-queue', 'shop-exchange', 'transit-straight', 'health-emergency-room', 'chat-shabbat-shalom']) {
      expect(ids).toContain(id);
    }
  });

  it('has at least 12 items and topic info for every topic', () => {
    for (const topic of HEBREW_TOPICS) {
      expect(PHRASES[topic].length).toBeGreaterThanOrEqual(12);
      const info = HEBREW_TOPIC_INFO[topic];
      expect(info.label).not.toBe('');
      expect(info.description).not.toBe('');
      expect(info.icon).not.toBe('');
      expect(['beginner', 'intermediate']).toContain(info.level);
    }
    expect(Object.keys(HEBREW_TOPIC_INFO).sort()).toEqual([...HEBREW_TOPICS].sort());
  });

  it('every item is well formed Hebrew with transliteration and English', () => {
    for (const phrase of all) {
      hebrewOnly(phrase.hebrew);
      expect(phrase.transliteration.trim()).not.toBe('');
      expect(phrase.english.trim()).not.toBe('');
      expect(['phrase', 'word']).toContain(phraseKind(phrase));
      if (phrase.notes !== undefined) expect(phrase.notes.trim()).not.toBe('');
      if (phrase.forms) {
        for (const variant of [phrase.forms.m, phrase.forms.f]) {
          hebrewOnly(variant.hebrew);
          expect(variant.transliteration.trim()).not.toBe('');
        }
        expect(phrase.hebrew).toBe(phrase.forms.m.hebrew);
      }
    }
  });

  it('mixes words and gendered phrases', () => {
    expect(all.some((phrase) => phraseKind(phrase) === 'word')).toBe(true);
    expect(PHRASES['verbs-everyday'].every((phrase) => phrase.forms)).toBe(true);
  });
});

describe('currentTopics', () => {
  const now = at(2027, 1, 10);

  it('before the move follows open task categories in topic order', () => {
    expect(currentTopics('2027-03-01', ['money', 'packing', 'housing', 'money'], now))
      .toEqual(['apartment-hunting', 'banking', 'home-and-furniture']);
    expect(currentTopics('2027-03-01', ['immigration'], now)).toEqual(['bureaucracy']);
    expect(currentTopics('2027-03-01', ['healthcare', 'work'], now)).toEqual(['work-and-office', 'pharmacy']);
  });

  it('falls back to conversation when no open category matches or there is no move date', () => {
    expect(currentTopics('2027-03-01', ['packing'], now)).toEqual(['conversation']);
    expect(currentTopics(null, [], now)).toEqual(['conversation']);
    expect(currentTopics(null, ['housing'], now)).toEqual(['apartment-hunting', 'home-and-furniture']);
  });

  it('from moving day on shifts to everyday topics regardless of tasks', () => {
    const firstWeek = ['shopping', 'transport', 'health', 'conversation'];
    expect(currentTopics('2027-01-10', ['housing'], now)).toEqual(firstWeek);
    expect(currentTopics('2027-01-04', [], now)).toEqual(firstWeek);
  });

  it('rotates the everyday topics weekly after arrival and wraps around', () => {
    const week = (w: number) => currentTopics('2027-01-10', [], at(2027, 1, 10 + w * 7));
    expect(week(1)).toEqual(['supermarket', 'directions', 'phone-and-internet', 'greetings-basics']);
    expect(week(2)).toEqual(['cafe', 'food-and-restaurants', 'pharmacy', 'small-talk']);
    expect(week(3)).toEqual(['numbers', 'time-and-dates', 'emergencies', 'home-and-furniture']);
    expect(week(4)).toEqual(week(0));
    expect(currentTopics('2026-12-01', ['housing'], now)).toEqual(week(1));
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
