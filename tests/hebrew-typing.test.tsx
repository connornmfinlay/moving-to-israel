import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { HebrewTyping, type ProgressRow } from '../src/components/HebrewTyping';
import { HEBREW_TOPICS, PHRASES } from '../src/hebrew/phrases';
import { checkAnswer, normalizeHebrew } from '../src/logic/hebrewText';
import { dueItems, reviewsDue } from '../src/logic/srs';
import {
  KEYBOARD_LESSONS,
  addStats,
  lessonProgress,
  cpm,
  diffAccuracy,
  diffStats,
  isLessonUnlocked,
  lessonPassed,
  mostMissed,
  passedLessons,
  scoreTypingTest,
  statsAccuracy,
  typingTestWords,
  wpm,
} from '../src/logic/typing';

const TODAY = '2026-09-27';
const FIRST = HEBREW_TOPICS.flatMap((t) => PHRASES[t])[0];

function clock(step = 1000) {
  let t = 0;
  return () => (t += step);
}

async function setup(progress: ProgressRow[] = []) {
  const onGrade = jest.fn();
  const onLessonResult = jest.fn();
  const onActivity = jest.fn();
  const utils = await render(
    <HebrewTyping progress={progress} today={TODAY} onGrade={onGrade} onLessonResult={onLessonResult} onActivity={onActivity} now={clock()} />,
  );
  return { onGrade, onLessonResult, onActivity, ...utils };
}

async function pressKey(char: string) {
  await fireEvent.press(screen.getByTestId(`hebrew-key-${char}`));
}

async function typeOnScreen(text: string) {
  for (const c of text) {
    if (c === ' ') await fireEvent.press(screen.getByLabelText('Space'));
    else await pressKey(c);
  }
}

describe('typing maths', () => {
  it('computes WPM, CPM and accuracy', () => {
    expect(wpm(50, 60000)).toBe(10);
    expect(cpm(50, 30000)).toBe(100);
    expect(wpm(10, 0)).toBe(0);
    expect(lessonPassed(9, 10)).toBe(true);
    expect(lessonPassed(8, 10)).toBe(false);
    expect(lessonPassed(0, 0)).toBe(false);
  });

  it('unlocks lessons in order once the previous one is passed', () => {
    const passed = passedLessons([
      { itemId: 'kb-lesson-1', correct: 1 },
      { itemId: 'kb-lesson-2', correct: 0 },
      { itemId: 'apt-for-rent', correct: 3 },
    ]);
    expect([...passed]).toEqual(['kb-lesson-1']);
    expect(isLessonUnlocked(0, passed)).toBe(true);
    expect(isLessonUnlocked(1, passed)).toBe(true);
    expect(isLessonUnlocked(2, passed)).toBe(false);
  });

  it('stores lesson results without ever making them due for review', () => {
    const failed = lessonProgress(null, false, TODAY);
    const passed = lessonProgress(failed, true, TODAY);
    expect(failed.wrong).toBe(1);
    expect(passed.correct).toBe(1);
    const rows = [{ itemId: 'kb-lesson-1', ...failed }, { itemId: 'kb-lesson-2', ...passed }];
    expect(reviewsDue(rows, TODAY)).toBe(0);
    expect(reviewsDue(rows, '2099-01-01')).toBe(0);
    expect(dueItems(['kb-lesson-1', 'kb-lesson-2'], rows, '2099-01-01', { newPerDay: 0, maxReviews: 10 })).toEqual([]);
    expect([...passedLessons(rows)]).toEqual(['kb-lesson-2']);
  });

  it('starts with the home row and covers finals', () => {
    expect(KEYBOARD_LESSONS[0].letters).toBe('שדגכעיחל');
    expect(KEYBOARD_LESSONS.at(-1)!.letters).toBe('ךףןםץ');
  });

  it('derives stats and most-missed letters from a diff', () => {
    const { diff } = checkAnswer('שלום', 'שלים');
    const stats = diffStats(diff, 4, 2000);
    expect(stats.errors).toBe(1);
    expect(stats.missed).toEqual({ ו: 1 });
    expect(diffAccuracy(diff)).toBe(0.75);
    const total = addStats(stats, { chars: 4, ms: 1000, errors: 2, missed: { ו: 1, ל: 1 } });
    expect(total).toEqual({ chars: 8, ms: 3000, errors: 3, missed: { ו: 2, ל: 1 } });
    expect(statsAccuracy(total)).toBe(5 / 8);
    expect(mostMissed(total.missed)).toEqual(['ו', 'ל']);
  });
});

describe('keyboard lessons', () => {
  it('shows only the first lesson unlocked with no progress', async () => {
    await setup();
    expect(screen.getByLabelText('Lesson 1: Home row')).toBeTruthy();
    expect(screen.getByLabelText('Lesson 2: Top row, locked')).toBeTruthy();
  });

  it('opens the next lesson when the previous one is passed', async () => {
    await setup([{ itemId: 'kb-lesson-1', box: 1, dueDate: TODAY, correct: 1, wrong: 0, lastReviewedAt: TODAY }]);
    expect(screen.getByLabelText('Lesson 2: Top row')).toBeTruthy();
    expect(screen.getByLabelText('Lesson 3: Bottom row, locked')).toBeTruthy();
  });

  it('advances on a correct key, flags a miss with a hint, and passes at 90%+', async () => {
    const { onGrade, onLessonResult, onActivity } = await setup();
    await fireEvent.press(screen.getByLabelText('Lesson 1: Home row'));
    const lesson = KEYBOARD_LESSONS[0];
    expect(screen.getByLabelText(`Type ${lesson.drills[0]}`)).toBeTruthy();
    expect(screen.getByTestId('hebrew-key-ש').props.accessibilityState.selected).toBe(true);

    await pressKey('ד'); // miss
    expect(screen.getByText('Not quite, try again.')).toBeTruthy();
    expect(screen.getByText('Hint: ש is on the A key')).toBeTruthy();
    await pressKey('ש');
    expect(screen.getByLabelText(`Type ${lesson.drills[1]}`)).toBeTruthy();

    for (const drill of lesson.drills.slice(1)) await typeOnScreen(drill);
    expect(screen.getByText('Lesson passed')).toBeTruthy();
    expect(screen.getByText('Unlocked: Top row')).toBeTruthy();
    expect(onLessonResult).toHaveBeenCalledWith('kb-lesson-1', true);
    expect(onGrade).not.toHaveBeenCalled();
    const keystrokes = lesson.drills.join('').length + 1;
    expect(onActivity).toHaveBeenCalledWith(expect.objectContaining({ typingChars: keystrokes, typingErrors: 1 }));
    expect(screen.getByText('Most missed: ש')).toBeTruthy();
    const lessonWpm = screen.getByLabelText(/^WPM /).props.accessibilityLabel.replace('WPM ', '');
    expect(screen.getByLabelText(`Session WPM ${lessonWpm}`)).toBeTruthy();
  });

  it('does not pass a lesson below 90% accuracy', async () => {
    const { onLessonResult } = await setup();
    await fireEvent.press(screen.getByLabelText('Lesson 1: Home row'));
    for (const drill of KEYBOARD_LESSONS[0].drills) {
      await pressKey('ז');
      await typeOnScreen(drill);
    }
    expect(screen.getByText('Keep practising')).toBeTruthy();
    expect(onLessonResult).toHaveBeenCalledWith('kb-lesson-1', false);
  });
});

describe('copy typing', () => {
  it('colours each character and reports accuracy and speed', async () => {
    const { onActivity } = await setup();
    await fireEvent.press(screen.getByText('Copy typing'));
    expect(screen.getAllByText(FIRST.hebrew).length).toBeGreaterThan(0);
    const chars = [...normalizeHebrew(FIRST.hebrew)];
    const typed = [...chars.slice(0, -1), chars.at(-1) === 'ה' ? 'ח' : 'ה'].join('');
    await fireEvent.press(screen.getByText('System keyboard'));
    await fireEvent.changeText(screen.getByLabelText('Type in Hebrew'), typed);
    expect(screen.getAllByTestId('diff-wrong')).toHaveLength(1);
    expect(screen.getAllByTestId('diff-ok')).toHaveLength(chars.length - 1);
    await fireEvent.press(screen.getByText('Check'));
    const pctExpected = Math.round(((chars.length - 1) / chars.length) * 100);
    expect(screen.getByLabelText(`Accuracy ${pctExpected}%`)).toBeTruthy();
    expect(screen.getByText('CPM')).toBeTruthy();
    expect(onActivity).toHaveBeenCalledWith(
      expect.objectContaining({ typingChars: chars.length, typingErrors: 1 }),
    );
    expect(onActivity.mock.calls[0][0].typingMs).toBeGreaterThan(0);
  });
});

describe('translate typing', () => {
  async function answer(text: string) {
    await fireEvent.press(screen.getByText('Translate'));
    expect(screen.getByText(FIRST.english)).toBeTruthy();
    await fireEvent.press(screen.getByText('System keyboard'));
    await fireEvent.changeText(screen.getByLabelText('Type in Hebrew'), text);
    await fireEvent.press(screen.getByText('Check'));
  }

  it('grades a correct answer good and records a review', async () => {
    const { onGrade, onActivity } = await setup();
    await answer(FIRST.hebrew);
    expect(screen.getByText('Correct!')).toBeTruthy();
    expect(onGrade).toHaveBeenCalledWith(FIRST.id, 'good');
    expect(onActivity).toHaveBeenCalledWith(expect.objectContaining({ reviews: 1, correct: 1 }));
  });

  it('grades a one-letter slip as almost (hard)', async () => {
    const { onGrade } = await setup();
    await answer(FIRST.hebrew.slice(0, -1));
    expect(screen.getByText('So close!')).toBeTruthy();
    expect(onGrade).toHaveBeenCalledWith(FIRST.id, 'hard');
  });

  it('grades a wrong answer again, shows the answer and a final-form hint', async () => {
    const { onGrade, onActivity } = await setup();
    await answer('שלומ');
    expect(screen.getByText('Not quite')).toBeTruthy();
    expect(screen.getByText('At the end of a word, מ is written ם.')).toBeTruthy();
    expect(onGrade).toHaveBeenCalledWith(FIRST.id, 'again');
    expect(onActivity).toHaveBeenCalledWith(expect.objectContaining({ reviews: 1, correct: 0 }));
  });

  it('toggles the transliteration hint', async () => {
    await setup();
    await fireEvent.press(screen.getByText('Translate'));
    expect(screen.queryByText(FIRST.transliteration)).toBeNull();
    await fireEvent.press(screen.getByText('Show transliteration'));
    expect(screen.getByText(FIRST.transliteration)).toBeTruthy();
  });
});

describe('input toggle', () => {
  it('switches between the on-screen keyboard and the system keyboard with a tip', async () => {
    await setup();
    await fireEvent.press(screen.getByText('Copy typing'));
    expect(screen.getByTestId('hebrew-key-ש')).toBeTruthy();
    expect(screen.queryByLabelText('Type in Hebrew')).toBeNull();
    await fireEvent.press(screen.getByText('System keyboard'));
    expect(screen.queryByTestId('hebrew-key-ש')).toBeNull();
    expect(screen.getByLabelText('Type in Hebrew')).toBeTruthy();
    expect(screen.getByText(/iOS Settings/)).toBeTruthy();
    await fireEvent.press(screen.getByText('On-screen keyboard'));
    expect(screen.getByTestId('hebrew-key-ש')).toBeTruthy();
  });

  it('runs a lesson drill through the system keyboard', async () => {
    await setup();
    await fireEvent.press(screen.getByText('System keyboard'));
    await fireEvent.press(screen.getByLabelText('Lesson 1: Home row'));
    await fireEvent.changeText(screen.getByLabelText('Type in Hebrew'), 'ש');
    expect(screen.getByLabelText(`Type ${KEYBOARD_LESSONS[0].drills[1]}`)).toBeTruthy();
  });
});

describe('typing test maths', () => {
  it('builds a stable, seeded run of plain single words', () => {
    const phrases = ['מה שלומך?', 'שלום', 'קו 5', "צ'ק", 'מה נשמע'];
    const words = typingTestWords(phrases, 1);
    expect([...words].sort()).toEqual(['מה', 'נשמע', 'קו', 'שלום', 'שלומך'].sort());
    expect(typingTestWords(phrases, 1)).toEqual(words);
    const all = HEBREW_TOPICS.flatMap((t) => PHRASES[t]).map((p) => p.hebrew);
    expect(typingTestWords(all, 0)).not.toEqual(typingTestWords(all, 1));
    expect(typingTestWords(all, 0).length).toBeGreaterThan(50);
  });

  it('scores WPM from correct words plus their spaces, raw CPM from everything typed', () => {
    const score = scoreTypingTest(
      [
        { expected: 'שלום', typed: 'שלום' },
        { expected: 'תודה', typed: 'תודה' },
        { expected: 'בבקשה', typed: 'בבקשה' },
        { expected: 'טוב', typed: 'טיב' },
      ],
      60000,
    );
    // Correct: (4+1) + (4+1) + (5+1) = 16 chars; typed: 16 + (3+1) = 20.
    expect(score.wpm).toBe(3);
    expect(score.cpm).toBe(20);
    expect(score.correctWords).toBe(3);
    expect(score.totalWords).toBe(4);
    expect(score.accuracy).toBe(18 / 20);
    expect(score.stats).toEqual({ chars: 20, ms: 60000, errors: 2, missed: { ו: 1 } });
    expect(scoreTypingTest([{ expected: 'שלום', typed: 'שלום' }], 30000).wpm).toBe(2);
  });

  it('counts letters left off a short word as missed and scores an empty test as zero', () => {
    expect(scoreTypingTest([{ expected: 'שלום', typed: 'של' }], 60000).stats.missed).toEqual({ ו: 1, ם: 1 });
    expect(scoreTypingTest([], 60000)).toMatchObject({ wpm: 0, cpm: 0, accuracy: 0, totalWords: 0 });
  });
});

describe('typing test', () => {
  const WORDS = typingTestWords(HEBREW_TOPICS.flatMap((t) => PHRASES[t]).map((p) => p.hebrew), 0);
  const wrongFor = (word: string) => (word.startsWith('ש') ? 'ד' : 'ש');

  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  async function setupTest() {
    const onActivity = jest.fn();
    await render(
      <HebrewTyping progress={[]} today={TODAY} onGrade={jest.fn()} onLessonResult={jest.fn()} onActivity={onActivity} now={() => Date.now()} />,
    );
    await fireEvent.press(screen.getByText('Typing test'));
    return { onActivity };
  }
  const advance = (ms: number) => act(async () => void jest.advanceTimersByTime(ms));

  it('defaults to 60s, explains the test and starts the clock on the first key', async () => {
    await setupTest();
    expect(screen.getByText(/press Space to move on/)).toBeTruthy();
    expect(screen.getByText('30s')).toBeTruthy();
    expect(screen.getByText('120s')).toBeTruthy();
    await advance(5000);
    expect(screen.getByLabelText('Time left 60s')).toBeTruthy();
    await pressKey([...WORDS[0]][0]);
    await advance(5000);
    expect(screen.getByLabelText('Time left 55s')).toBeTruthy();
    expect(screen.queryByText(/press Space to move on/)).toBeNull();
  });

  it('advances on a correct word, counts a wrong word and never goes back', async () => {
    await setupTest();
    expect(screen.getByLabelText(`Current word ${WORDS[0]}`)).toBeTruthy();
    await typeOnScreen(`${WORDS[0]} `);
    expect(screen.getByLabelText(`Current word ${WORDS[1]}`)).toBeTruthy();
    expect(screen.getAllByTestId('test-word-correct')).toHaveLength(1);
    // Backspace only edits the current word.
    await pressKey(wrongFor(WORDS[1]));
    await fireEvent.press(screen.getByLabelText('Backspace'));
    await fireEvent.press(screen.getByLabelText('Backspace'));
    expect(screen.getByLabelText(`Current word ${WORDS[1]}`)).toBeTruthy();
    await typeOnScreen(`${wrongFor(WORDS[1])} `);
    expect(screen.getByLabelText(`Current word ${WORDS[2]}`)).toBeTruthy();
    expect(screen.getAllByTestId('test-word-wrong')).toHaveLength(1);
  });

  it('ends at zero with a result card and records the activity', async () => {
    const { onActivity } = await setupTest();
    await fireEvent.press(screen.getByText('30s'));
    await typeOnScreen(`${WORDS[0]} ${wrongFor(WORDS[1])} `);
    await advance(29000);
    expect(screen.queryByText('Try again')).toBeNull();
    await advance(1500);
    const chars = [...WORDS[0]].length + 1;
    const expected = scoreTypingTest(
      [{ expected: WORDS[0], typed: WORDS[0] }, { expected: WORDS[1], typed: wrongFor(WORDS[1]) }],
      30000,
    );
    expect(screen.getByLabelText(`WPM ${wpm(chars, 30000)}`)).toBeTruthy();
    expect(screen.getByLabelText(`Raw CPM ${expected.cpm}`)).toBeTruthy();
    expect(screen.getByLabelText(`Accuracy ${Math.round(expected.accuracy * 100)}%`)).toBeTruthy();
    expect(screen.getByLabelText('Words 1/2')).toBeTruthy();
    expect(screen.getByLabelText('Test missed letters')).toHaveTextContent(/Most missed:/);
    expect(screen.getByText(`Best 30s this session: ${expected.wpm} WPM`)).toBeTruthy();
    expect(screen.queryByText('New best!')).toBeNull();
    expect(onActivity).toHaveBeenCalledTimes(1);
    expect(onActivity).toHaveBeenCalledWith({ typingChars: expected.stats.chars, typingMs: 30000, typingErrors: expected.stats.errors });
    expect(screen.getByLabelText(`Session WPM ${wpm(expected.stats.chars, 30000)}`)).toBeTruthy();
  });

  it('resets on try again and flags a new best for the duration', async () => {
    await setupTest();
    await fireEvent.press(screen.getByText('30s'));
    await typeOnScreen(`${WORDS[0]} `);
    await advance(30500);
    await fireEvent.press(screen.getByText('Try again'));
    expect(screen.getByLabelText('Time left 30s')).toBeTruthy();
    expect(screen.queryByTestId('test-word-correct')).toBeNull();
    const next = typingTestWords(HEBREW_TOPICS.flatMap((t) => PHRASES[t]).map((p) => p.hebrew), 1);
    expect(screen.getByLabelText(`Current word ${next[0]}`)).toBeTruthy();
    await advance(5000);
    expect(screen.getByLabelText('Time left 30s')).toBeTruthy();
    await typeOnScreen(`${next[0]} ${next[1]} ${next[2]} ${next[3]} ${next[4]} `);
    await advance(30500);
    expect(screen.getByText('New best!')).toBeTruthy();
    // Changing duration from the result starts a fresh test with its own best.
    await fireEvent.press(screen.getByText('60s'));
    expect(screen.getByLabelText('Time left 60s')).toBeTruthy();
  });

  it('works through the system keyboard', async () => {
    await setupTest();
    await fireEvent.press(screen.getByText('System keyboard'));
    await fireEvent.changeText(screen.getByLabelText('Type in Hebrew'), `${WORDS[0]} `);
    expect(screen.getByLabelText(`Current word ${WORDS[1]}`)).toBeTruthy();
    expect(screen.getAllByTestId('test-word-correct')).toHaveLength(1);
  });
});
