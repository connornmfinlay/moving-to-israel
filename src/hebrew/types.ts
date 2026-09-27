export interface PhraseForm {
  hebrew: string;
  transliteration: string;
}

export interface Phrase {
  id: string;
  /** Unvowelled modern Hebrew. For gendered phrases this is the masculine form. */
  hebrew: string;
  transliteration: string;
  english: string;
  /** A single vocabulary word rather than a phrase. Missing means 'phrase'. */
  kind?: 'phrase' | 'word';
  /** Short usage or grammar tip. */
  notes?: string;
  /** Masculine and feminine versions, for phrases that change with the speaker's or listener's gender. */
  forms?: { m: PhraseForm; f: PhraseForm };
}

/** Shorthand for a plain phrase, with an optional usage note. */
export function phrase(id: string, hebrew: string, transliteration: string, english: string, notes?: string): Phrase {
  return notes ? { id, hebrew, transliteration, english, notes } : { id, hebrew, transliteration, english };
}

/** Shorthand for a single vocabulary word, with an optional usage note. */
export function word(id: string, hebrew: string, transliteration: string, english: string, notes?: string): Phrase {
  return { ...phrase(id, hebrew, transliteration, english, notes), kind: 'word' };
}

/** Shorthand for a phrase with masculine (the default shown) and feminine forms. */
export function gendered(id: string, english: string, m: PhraseForm, f: PhraseForm, notes?: string): Phrase {
  return { ...phrase(id, m.hebrew, m.transliteration, english, notes), forms: { m, f } };
}

/** Builds a form pair: `form('אני שמח', 'ani same\'ach')`. */
export function form(hebrew: string, transliteration: string): PhraseForm {
  return { hebrew, transliteration };
}

/** Kind of an item, defaulting to 'phrase'. */
export function phraseKind(item: Phrase): 'phrase' | 'word' {
  return item.kind ?? 'phrase';
}
