// Hebrew typing practice: keyboard lessons plus speed/accuracy maths. Pure: no React, no storage.

import { normalizeHebrew, type DiffChar } from './hebrewText';
import { review, type SrsState } from './srs';

export interface KeyboardLesson {
  /** Stored as a hebrew_progress item id; never rename. */
  id: string;
  title: string;
  /** Letters introduced by this lesson. */
  letters: string;
  /** Sequences typed in the drill, in order. */
  drills: string[];
}

/** Accuracy needed on a lesson to unlock the next one. */
export const LESSON_PASS_ACCURACY = 0.9;
/** Drills at the start of a lesson that always show the key hint. */
export const HINTED_DRILLS = 3;

/** Single letters first, then each letter paired with its neighbour, then a three-letter run. */
function buildDrills(letters: string): string[] {
  const chars = [...letters];
  const pairs = chars.map((c, i) => c + chars[(i + 1) % chars.length]);
  const triples = chars.map((c, i) => c + chars[(i + 2) % chars.length] + chars[(i + 4) % chars.length]);
  return [...chars, ...pairs, ...triples.slice(0, 4)];
}

const lesson = (n: number, title: string, letters: string, drills?: string[]): KeyboardLesson =>
  ({ id: `kb-lesson-${n}`, title, letters, drills: drills ?? buildDrills(letters) });

export const KEYBOARD_LESSONS: readonly KeyboardLesson[] = [
  lesson(1, 'Home row', 'שדגכעיחל'),
  lesson(2, 'Top row', 'קראטופ'),
  lesson(3, 'Bottom row', 'זסבהנמצת'),
  lesson(4, 'Final letters', 'ךףןםץ', [...'ךףןםץ', 'לך', 'כף', 'כן', 'אם', 'עץ', 'ארץ', 'שלום', 'מלך']),
];

export interface LessonProgressRow {
  itemId: string;
  correct: number;
}

/** Lessons whose drill has been passed at least once. */
export function passedLessons(rows: readonly LessonProgressRow[]): Set<string> {
  const ids = new Set(KEYBOARD_LESSONS.map((l) => l.id));
  return new Set(rows.filter((r) => ids.has(r.itemId) && r.correct > 0).map((r) => r.itemId));
}

/** Due date for lesson rows: they share hebrew_progress with phrases but are never due for review. */
export const LESSON_NEVER_DUE = '9999-12-31';

/** Next stored state for a lesson: counts passes/fails like a review but never becomes due. */
export function lessonProgress(prev: SrsState | null, passed: boolean, today: string): SrsState {
  return { ...review(prev, passed ? 'good' : 'again', today), dueDate: LESSON_NEVER_DUE };
}

/** The first lesson is always open; each later one opens once the previous one is passed. */
export function isLessonUnlocked(index: number, passed: ReadonlySet<string>): boolean {
  return index === 0 || passed.has(KEYBOARD_LESSONS[index - 1]?.id ?? '');
}

export function accuracy(correct: number, attempts: number): number {
  return attempts === 0 ? 1 : correct / attempts;
}

export function lessonPassed(correct: number, attempts: number): boolean {
  return attempts > 0 && accuracy(correct, attempts) >= LESSON_PASS_ACCURACY;
}

/** Characters per minute. */
export function cpm(chars: number, ms: number): number {
  return ms <= 0 ? 0 : Math.round((chars * 60000) / ms);
}

/** Words per minute, with the standard five characters per word. */
export function wpm(chars: number, ms: number): number {
  return ms <= 0 ? 0 : Math.round((chars / 5) * (60000 / ms));
}

export interface TypingStats {
  chars: number;
  ms: number;
  errors: number;
  /** Expected letter -> times it was missed. */
  missed: Record<string, number>;
}

export const EMPTY_STATS: TypingStats = { chars: 0, ms: 0, errors: 0, missed: {} };

export function addStats(a: TypingStats, b: TypingStats): TypingStats {
  const missed = { ...a.missed };
  for (const [letter, n] of Object.entries(b.missed)) missed[letter] = (missed[letter] ?? 0) + n;
  return { chars: a.chars + b.chars, ms: a.ms + b.ms, errors: a.errors + b.errors, missed };
}

/** Share of typed characters that were right, 0-1. */
export function statsAccuracy(stats: TypingStats): number {
  return accuracy(Math.max(0, stats.chars - stats.errors), stats.chars);
}

/** Letters missed most often, most first; ties in first-missed order. Spaces are ignored. */
export function mostMissed(missed: Record<string, number>, count = 3): string[] {
  return Object.entries(missed)
    .filter(([letter, n]) => letter.trim() !== '' && n > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([letter]) => letter);
}

/** Stats for one typed answer from its checkAnswer diff. */
export function diffStats(diff: readonly DiffChar[], typedChars: number, ms: number): TypingStats {
  const missed: Record<string, number> = {};
  let errors = 0;
  for (const d of diff) {
    if (d.status === 'ok') continue;
    errors++;
    const letter = d.status === 'wrong' ? d.expected : d.status === 'missing' ? d.char : undefined;
    if (letter) missed[letter] = (missed[letter] ?? 0) + 1;
  }
  return { chars: typedChars, ms, errors, missed };
}

/** Accuracy of one answer: matching characters over the longer of expected and typed. */
export function diffAccuracy(diff: readonly DiffChar[]): number {
  const ok = diff.filter((d) => d.status === 'ok').length;
  return accuracy(ok, diff.length);
}

// ---------- Timed typing test ----------

export const TEST_DURATIONS = [30, 60, 120] as const;
export const DEFAULT_TEST_DURATION = 60;

const HEBREW_WORD = /^[א-ת]{2,}$/;

/** Small seeded PRNG (mulberry32), so a seed always gives the same word order. */
function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Word run for a timed test: the unique plain-letter words of the given unpointed phrases
 * (anything with digits, Latin or a geresh is skipped), shuffled deterministically by `seed`.
 */
export function typingTestWords(phrases: readonly string[], seed = 0): string[] {
  const words = [...new Set(phrases.flatMap((p) => normalizeHebrew(p).split(' ')))].filter((w) => HEBREW_WORD.test(w));
  const random = seededRandom(seed);
  for (let i = words.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [words[i], words[j]] = [words[j], words[i]];
  }
  return words;
}

/** One word submitted (with Space) during a timed test. */
export interface TestWord {
  expected: string;
  typed: string;
}

export interface TypingTestScore {
  /** Correct characters / 5 per minute; each correct word also earns the space after it. */
  wpm: number;
  /** Everything typed, right or wrong, per minute. */
  cpm: number;
  /** Share of keystrokes that were right, 0-1. */
  accuracy: number;
  correctWords: number;
  totalWords: number;
  stats: TypingStats;
}

/** Score the words submitted in a timed test that ran for `ms`. A word left unfinished at the end is not counted. */
export function scoreTypingTest(words: readonly TestWord[], ms: number): TypingTestScore {
  const missed: Record<string, number> = {};
  let typedChars = 0;
  let okChars = 0;
  let correctChars = 0;
  let correctWords = 0;
  for (const { expected, typed } of words) {
    const e = [...expected];
    const t = [...typed];
    typedChars += t.length + 1;
    if (expected === typed) {
      correctWords++;
      correctChars += t.length + 1;
      okChars += t.length + 1;
      continue;
    }
    for (let i = 0; i < e.length; i++) {
      if (e[i] === t[i]) okChars++;
      else missed[e[i]] = (missed[e[i]] ?? 0) + 1;
    }
  }
  return {
    wpm: wpm(correctChars, ms),
    cpm: cpm(typedChars, ms),
    accuracy: typedChars === 0 ? 0 : okChars / typedChars,
    correctWords,
    totalWords: words.length,
    stats: { chars: typedChars, ms, errors: typedChars - okChars, missed },
  };
}
