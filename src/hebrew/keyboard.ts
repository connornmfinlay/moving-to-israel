// Standard Israeli Hebrew keyboard layout (SI-1452), with the Latin key each character sits on,
// so practice builds muscle memory for a real keyboard.

export interface KeyDef {
  /** What the key types in the Hebrew layout. */
  char: string;
  /** The Latin key it shares on a QWERTY keyboard. */
  latin: string;
}

const row = (chars: string, latin: string): KeyDef[] =>
  [...chars].map((char, i) => ({ char, latin: latin[i] }));

export const HEBREW_KEYBOARD_ROWS: readonly (readonly KeyDef[])[] = [
  row("/'קראטוןםפ", 'qwertyuiop'),
  row('שדגכעיחלךף', 'asdfghjkl;'),
  row('זסבהנמצתץ', 'zxcvbnm,.'),
];

/** English names for the letter forms, for accessibility labels. */
export const HEBREW_LETTER_NAMES: Record<string, string> = {
  א: 'Alef', ב: 'Bet', ג: 'Gimel', ד: 'Dalet', ה: 'He', ו: 'Vav', ז: 'Zayin', ח: 'Het', ט: 'Tet',
  י: 'Yod', כ: 'Kaf', ך: 'Final Kaf', ל: 'Lamed', מ: 'Mem', ם: 'Final Mem', נ: 'Nun', ן: 'Final Nun',
  ס: 'Samekh', ע: 'Ayin', פ: 'Pe', ף: 'Final Pe', צ: 'Tsadi', ץ: 'Final Tsadi', ק: 'Qof', ר: 'Resh',
  ש: 'Shin', ת: 'Tav', "'": 'Geresh', '/': 'Slash',
};

const KEYS = HEBREW_KEYBOARD_ROWS.flat();

/** The Latin key a Hebrew character is typed with, e.g. ש -> 'a'. */
export function keyForLetter(letter: string): string | null {
  return KEYS.find((k) => k.char === letter)?.latin ?? null;
}

/** The Hebrew character on a Latin key, e.g. 'a' -> ש. Case-insensitive. */
export function letterForKey(key: string): string | null {
  const latin = key.toLowerCase();
  return KEYS.find((k) => k.latin === latin)?.char ?? null;
}
