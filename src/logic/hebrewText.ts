// Tolerant Hebrew answer checking for typing practice. Pure: no React, no storage.

export type DiffStatus = 'ok' | 'wrong' | 'missing' | 'extra';

export interface DiffChar {
  /** The character shown: the expected one for ok/missing, the typed one for wrong/extra. */
  char: string;
  status: DiffStatus;
  /** For `wrong`: the character that should have been typed. */
  expected?: string;
}

export interface AnswerCheck {
  correct: boolean;
  /** One edit away on an answer longer than 4 characters: worth a "so close" nudge. */
  almost: boolean;
  /** 0 (nothing alike) to 1 (identical), from edit distance. */
  closeness: number;
  diff: DiffChar[];
}

const MAQAF = '־';
const MARKS = /[֑-ׇ]/g;
const GERESH = /[׳‘’`´]/g;
const GERSHAYIM = /[״“”]/g;
const DASHES = new RegExp(`[${MAQAF}\\-‐-―]`, 'g');
const PUNCTUATION = /[^\p{L}\p{N}\s'"]/gu;

/** Strip nikud/cantillation, normalise geresh/gershayim, drop punctuation, collapse whitespace. */
export function normalizeHebrew(s: string): string {
  return s
    .replace(DASHES, ' ')
    .replace(MARKS, '')
    .replace(GERESH, "'")
    .replace(GERSHAYIM, '"')
    .replace(PUNCTUATION, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** Compare a typed answer with the expected text after normalising both. */
export function checkAnswer(expected: string, typed: string): AnswerCheck {
  const a = [...normalizeHebrew(expected)];
  const b = [...normalizeHebrew(typed)];
  const rows = a.length + 1;
  const cols = b.length + 1;
  const d: number[][] = Array.from({ length: rows }, (_, i) =>
    Array.from({ length: cols }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
    }
  }

  const diff: DiffChar[] = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1] && d[i][j] === d[i - 1][j - 1]) {
      diff.push({ char: a[i - 1], status: 'ok' });
      i--;
      j--;
    } else if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + 1) {
      diff.push({ char: b[j - 1], status: 'wrong', expected: a[i - 1] });
      i--;
      j--;
    } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) {
      diff.push({ char: a[i - 1], status: 'missing' });
      i--;
    } else {
      diff.push({ char: b[j - 1], status: 'extra' });
      j--;
    }
  }
  diff.reverse();

  const distance = d[a.length][b.length];
  const longest = Math.max(a.length, b.length);
  const correct = distance === 0;
  return {
    correct,
    almost: !correct && distance === 1 && a.length > 4,
    closeness: longest === 0 ? 1 : 1 - distance / longest,
    diff,
  };
}

const FINAL_FORMS: Record<string, string> = { כ: 'ך', מ: 'ם', נ: 'ן', פ: 'ף', צ: 'ץ' };

export interface FinalFormHint {
  word: string;
  letter: string;
  finalForm: string;
}

/** The first word ending in a non-final letter that has a final form (e.g. כ instead of ך), or null. */
export function finalFormHint(typed: string): FinalFormHint | null {
  for (const word of normalizeHebrew(typed).split(' ')) {
    const letter = word.at(-1);
    if (letter && FINAL_FORMS[letter]) return { word, letter, finalForm: FINAL_FORMS[letter] };
  }
  return null;
}
