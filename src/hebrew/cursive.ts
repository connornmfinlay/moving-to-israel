/**
 * Hebrew cursive (ktav): what Israelis handwrite. Unicode has no separate cursive letters, so
 * cursive is ordinary Hebrew text rendered in CURSIVE_FONT (loaded once in the root layout).
 */
import { normalizeHebrew } from '../logic/hebrewText';
import { ALPHABET, type ExampleWord, type HebrewLetter } from './alphabet';

/** Font family for cursive text. Text falls back to the system font until it has loaded. */
export const CURSIVE_FONT = 'GveretLevin_400Regular';

export type CursiveForm = {
  id: string;
  /** The character, shown in print or (with CURSIVE_FONT) in cursive. */
  char: string;
  /** English name, e.g. "Alef" or "Final Kaf". */
  name: string;
  sound: string;
  /** How the cursive shape differs from print / how to recognise it. */
  tip: string;
  isFinal: boolean;
  exampleWord: ExampleWord;
};

/** Tips keyed by character: the 22 letters and the 5 final forms. */
const TIPS: Record<string, string> = {
  א: 'Two separate strokes: a "c"-like curve with a straight line beside it. Nothing like the print X shape.',
  ב: 'A curve open to the left with a flat base that pokes out to the right, a bit like a "2". The base is what separates it from Kaf.',
  ג: 'A tall stroke with a small foot kicking left at the bottom. Cursive Zayin is close to its mirror image.',
  ד: 'A small hooked shape, like the top half of a "3", instead of the print right angle.',
  ה: 'An open curve like Resh with a separate short stroke tucked inside; the two strokes do not touch.',
  ו: 'A single short straight line, much like print. It stops at the baseline (Final Nun keeps going).',
  ז: 'A short line with a kink to the right at the top. Compare Gimel, which bends the other way at the bottom.',
  ח: 'A rounded arch like a Latin "n": two legs joined by a curved top.',
  ט: 'A rounded bowl with a tail rising on the left, a bit like a "6" or an open "G".',
  י: 'A tiny tick floating at the top of the line, like an apostrophe.',
  כ: 'A plain backwards "c": a curve open to the left with no flat base (Bet has the base).',
  ך: 'A long straight stroke dropping below the line with a short turn at the top, like a walking stick.',
  ל: 'A tall loop rising above the other letters, like a handwritten Latin "l" with a curve under it.',
  מ: 'Looks like a slanted Latin "N": a rising stroke joined to a vertical one. No closed box as in print.',
  ם: 'A closed circle with a small stroke sticking up, like an "o" with a tick. Samech is the plain circle.',
  נ: 'A short upright stroke with a small foot turning left at the bottom.',
  ן: 'A long straight line dropping well below the baseline. Vav is the same line but short.',
  ס: 'A plain closed oval, like a Latin "o". Final Mem is the one with an extra stroke.',
  ע: 'A flowing shape like a handwritten "y", with a tail swinging left under the line.',
  פ: 'A spiral that curls in on itself, like a snail shell or the inside of an "@".',
  ף: 'A tall looped stroke that rises above the line and curls at the bottom; easy to mix up with Lamed.',
  צ: 'Like a "3" with a tall upward stroke on top. Ayin looks similar but sits lower and has no upstroke.',
  ץ: 'A long descending stroke with a loop flicking up at the top, taller than every letter around it.',
  ק: 'Like a Latin "p": a curve on top with a separate line dropping below the baseline.',
  ר: 'A simple rounded quarter-circle; the sharp print corner becomes one smooth curve.',
  ש: 'A round bowl with a curl inside, like a Latin "e" or a "c" with a loop. The three print prongs are gone.',
  ת: 'An arch like Chet with an extra foot kicking out at the bottom left, a bit like "π".',
};

/** All 27 forms in alphabet order, each final form right after its base letter. */
export const CURSIVE_FORMS: readonly CursiveForm[] = ALPHABET.flatMap((letter: HebrewLetter) => {
  const base: CursiveForm = {
    id: letter.id, char: letter.letter, name: letter.name, sound: letter.sound,
    tip: TIPS[letter.letter], isFinal: false, exampleWord: letter.exampleWord,
  };
  if (!letter.finalForm) return [base];
  return [base, {
    ...base, id: `${letter.id}-final`, char: letter.finalForm, name: `Final ${letter.name}`,
    sound: `${letter.sound} (used at the end of a word)`, tip: TIPS[letter.finalForm], isFinal: true,
  }];
});

/** Groups of letters that are easy to confuse when handwritten. */
export const CURSIVE_LOOKALIKES: readonly (readonly string[])[] = [
  ['ג', 'ז'],
  ['כ', 'ב'],
  ['ס', 'ם'],
  ['ח', 'ת'],
  ['ו', 'ן'],
  ['ע', 'צ'],
  ['ל', 'ף'],
];

export function cursiveForm(char: string): CursiveForm | undefined {
  return CURSIVE_FORMS.find((form) => form.char === char);
}

/** Other letters whose cursive shape resembles `char`. */
export function cursiveLookalikes(char: string): string[] {
  return [...new Set(CURSIVE_LOOKALIKES.filter((group) => group.includes(char)).flat())].filter((c) => c !== char);
}

/** Handwriting has no vowel marks, so cursive words are shown without nikud. */
export function withoutNikud(hebrew: string): string {
  return normalizeHebrew(hebrew);
}

export const CURSIVE_QUIZ_LENGTH = 10;
const LETTER_QUESTIONS = 7;
const SHORT_WORD_MAX = 4;
const OPTION_COUNT = 4;

export type CursiveQuestion = {
  kind: 'letter' | 'word';
  /** Shown in cursive; the matching print form is the answer. */
  answer: string;
  /** English name of the answer: a letter name or a word's transliteration. */
  answerName: string;
  /** For words, the English meaning. */
  english?: string;
  /** Print forms to choose from, including the answer. */
  options: { text: string; name: string }[];
};

/** Small deterministic PRNG (mulberry32) for repeatable quizzes in tests. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Short example words (no nikud), one per distinct spelling. */
const QUIZ_WORDS: readonly { text: string; name: string; english: string }[] = [
  ...new Map(
    ALPHABET.map((letter) => ({
      text: withoutNikud(letter.exampleWord.hebrew),
      name: letter.exampleWord.transliteration,
      english: letter.exampleWord.english,
    }))
      .filter((word) => word.text.length <= SHORT_WORD_MAX)
      .map((word) => [word.text, word] as const),
  ).values(),
];

/**
 * A round of CURSIVE_QUIZ_LENGTH questions: cursive letters first, then short cursive words.
 * Letter distractors prefer cursive look-alikes. Deterministic for a given `random`.
 */
export function buildCursiveQuiz(random: () => number = Math.random): CursiveQuestion[] {
  const letters = shuffle(CURSIVE_FORMS, random).slice(0, LETTER_QUESTIONS).map((form): CursiveQuestion => {
    const lookalikes = shuffle(cursiveLookalikes(form.char), random);
    const others = shuffle(
      CURSIVE_FORMS.map((f) => f.char).filter((c) => c !== form.char && !lookalikes.includes(c)), random);
    const distractors = [...lookalikes, ...others].slice(0, OPTION_COUNT - 1);
    return {
      kind: 'letter',
      answer: form.char,
      answerName: form.name,
      options: shuffle([form.char, ...distractors], random).map((c) => ({ text: c, name: cursiveForm(c)!.name })),
    };
  });
  const words = shuffle(QUIZ_WORDS, random).slice(0, CURSIVE_QUIZ_LENGTH - LETTER_QUESTIONS).map((word): CursiveQuestion => {
    const distractors = shuffle(QUIZ_WORDS.filter((w) => w.text !== word.text), random).slice(0, OPTION_COUNT - 1);
    return {
      kind: 'word',
      answer: word.text,
      answerName: word.name,
      english: word.english,
      options: shuffle([word, ...distractors], random).map((w) => ({ text: w.text, name: w.name })),
    };
  });
  return [...letters, ...words];
}
