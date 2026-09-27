import { checkAnswer, finalFormHint, normalizeHebrew } from '../src/logic/hebrewText';

describe('normalizeHebrew', () => {
  it('strips nikud and cantillation marks', () => {
    expect(normalizeHebrew('שָׁלוֹם')).toBe('שלום');
    expect(normalizeHebrew('בְּרֵאשִׁ֖ית')).toBe('בראשית');
  });

  it('turns maqaf and hyphens into spaces', () => {
    expect(normalizeHebrew('בית־ספר')).toBe('בית ספר');
    expect(normalizeHebrew('תל-אביב')).toBe('תל אביב');
  });

  it('normalises geresh and gershayim to ASCII quotes', () => {
    expect(normalizeHebrew('צ׳יפס')).toBe("צ'יפס");
    expect(normalizeHebrew('צ’יפס')).toBe("צ'יפס");
    expect(normalizeHebrew('ת״א')).toBe('ת"א');
    expect(normalizeHebrew('ת”א')).toBe('ת"א');
  });

  it('removes punctuation, collapses whitespace and trims', () => {
    expect(normalizeHebrew('  שלום,   מה  שלומך?! ')).toBe('שלום מה שלומך');
    expect(normalizeHebrew('כן.\n\tתודה')).toBe('כן תודה');
  });
});

describe('checkAnswer', () => {
  it('accepts an exact answer despite nikud and punctuation differences', () => {
    const result = checkAnswer('שָׁלוֹם!', ' שלום ');
    expect(result).toMatchObject({ correct: true, almost: false, closeness: 1 });
    expect(result.diff.every((d) => d.status === 'ok')).toBe(true);
    expect(result.diff.map((d) => d.char).join('')).toBe('שלום');
  });

  it('flags one typo on a longer phrase as almost', () => {
    const result = checkAnswer('מה שלומך', 'מה שלומח');
    expect(result.correct).toBe(false);
    expect(result.almost).toBe(true);
    expect(result.closeness).toBeCloseTo(1 - 1 / 8);
    expect(result.diff.at(-1)).toEqual({ char: 'ח', status: 'wrong', expected: 'ך' });
  });

  it('does not flag short words as almost', () => {
    expect(checkAnswer('כן', 'כו')).toMatchObject({ correct: false, almost: false, closeness: 0.5 });
  });

  it('reports wrong answers with low closeness', () => {
    const result = checkAnswer('תודה', 'בוקר טוב');
    expect(result.correct).toBe(false);
    expect(result.almost).toBe(false);
    expect(result.closeness).toBeLessThan(0.5);
  });

  it('marks missing and extra characters in the diff', () => {
    expect(checkAnswer('שלום', 'שלם').diff).toEqual([
      { char: 'ש', status: 'ok' },
      { char: 'ל', status: 'ok' },
      { char: 'ו', status: 'missing' },
      { char: 'ם', status: 'ok' },
    ]);
    expect(checkAnswer('שלום', 'שלוום').diff.filter((d) => d.status === 'extra')).toEqual([
      { char: 'ו', status: 'extra' },
    ]);
  });

  it('handles an empty answer', () => {
    const result = checkAnswer('כן', '');
    expect(result).toMatchObject({ correct: false, almost: false, closeness: 0 });
    expect(result.diff.map((d) => d.status)).toEqual(['missing', 'missing']);
  });
});

describe('finalFormHint', () => {
  it('detects a non-final letter at the end of a word', () => {
    expect(finalFormHint('שלומכ')).toEqual({ letter: 'כ', finalForm: 'ך', word: 'שלומכ' });
    expect(finalFormHint('שלומ עליכם')).toEqual({ letter: 'מ', finalForm: 'ם', word: 'שלומ' });
    expect(finalFormHint('אנ')?.finalForm).toBe('ן');
    expect(finalFormHint('כפ')?.finalForm).toBe('ף');
    expect(finalFormHint('ארצ?')?.finalForm).toBe('ץ');
  });

  it('returns null when final forms are used correctly', () => {
    expect(finalFormHint('שלום עליכם')).toBeNull();
    expect(finalFormHint('מה שלומך')).toBeNull();
    expect(finalFormHint('')).toBeNull();
  });
});
