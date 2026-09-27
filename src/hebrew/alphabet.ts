/** The Hebrew alphabet (22 letters, 5 final forms) and basic vowel marks (nikud). */

export type ExampleWord = { hebrew: string; transliteration: string; english: string };

export type HebrewLetter = {
  id: string;
  letter: string;
  /** English name, e.g. "Alef". */
  name: string;
  nameHebrew: string;
  /** How it sounds, described in English. */
  sound: string;
  transliteration: string;
  /** Form used at the end of a word, if the letter has one. */
  finalForm?: string;
  /** Letters commonly confused with this one (by shape or sound). */
  similarTo?: string[];
  /** Extra note, e.g. how a dagesh or dot changes the sound. */
  note?: string;
  exampleWord: ExampleWord;
};

export type NikudMark = {
  id: string;
  name: string;
  nameHebrew: string;
  /** The mark shown under/over a placeholder letter (ב). */
  sign: string;
  sound: string;
  exampleSyllable: { hebrew: string; transliteration: string };
};

export const ALPHABET: readonly HebrewLetter[] = [
  {
    id: 'alef', letter: 'א', name: 'Alef', nameHebrew: 'אָלֶף', sound: 'Silent; carries whatever vowel is attached',
    transliteration: "' (silent)", similarTo: ['ע'],
    exampleWord: { hebrew: 'אַבָּא', transliteration: 'aba', english: 'dad' },
  },
  {
    id: 'bet', letter: 'ב', name: 'Bet', nameHebrew: 'בֵּית', sound: 'b as in "boy"; v as in "van" without the dot',
    transliteration: 'b / v', similarTo: ['כ'],
    note: 'With a dagesh (בּ) it is "b"; without (ב) it is "v" (called Vet).',
    exampleWord: { hebrew: 'בַּיִת', transliteration: 'bayit', english: 'house' },
  },
  {
    id: 'gimel', letter: 'ג', name: 'Gimel', nameHebrew: 'גִּימֶל', sound: 'g as in "go"',
    transliteration: 'g', similarTo: ['נ'],
    exampleWord: { hebrew: 'גָּמָל', transliteration: 'gamal', english: 'camel' },
  },
  {
    id: 'dalet', letter: 'ד', name: 'Dalet', nameHebrew: 'דָּלֶת', sound: 'd as in "door"',
    transliteration: 'd', similarTo: ['ר'],
    exampleWord: { hebrew: 'דָּג', transliteration: 'dag', english: 'fish' },
  },
  {
    id: 'he', letter: 'ה', name: 'He', nameHebrew: 'הֵא', sound: 'h as in "hat"; often silent at the end of a word',
    transliteration: 'h', similarTo: ['ח', 'ת'],
    exampleWord: { hebrew: 'הַר', transliteration: 'har', english: 'mountain' },
  },
  {
    id: 'vav', letter: 'ו', name: 'Vav', nameHebrew: 'וָו', sound: 'v as in "van"; also the vowels o (וֹ) and u (וּ)',
    transliteration: 'v / o / u', similarTo: ['ז', 'ן'],
    exampleWord: { hebrew: 'וֶרֶד', transliteration: 'vered', english: 'rose' },
  },
  {
    id: 'zayin', letter: 'ז', name: 'Zayin', nameHebrew: 'זַיִן', sound: 'z as in "zoo"',
    transliteration: 'z', similarTo: ['ו'],
    exampleWord: { hebrew: 'זְמַן', transliteration: 'zman', english: 'time' },
  },
  {
    id: 'chet', letter: 'ח', name: 'Chet', nameHebrew: 'חֵית', sound: 'Throaty ch as in "Bach"',
    transliteration: 'ch', similarTo: ['ה', 'ת'],
    exampleWord: { hebrew: 'חָלָב', transliteration: 'chalav', english: 'milk' },
  },
  {
    id: 'tet', letter: 'ט', name: 'Tet', nameHebrew: 'טֵית', sound: 't as in "top" (same sound as Tav)',
    transliteration: 't', similarTo: ['ת'],
    exampleWord: { hebrew: 'טֶלֶפוֹן', transliteration: 'telefon', english: 'phone' },
  },
  {
    id: 'yod', letter: 'י', name: 'Yod', nameHebrew: 'יוֹד', sound: 'y as in "yes"; also marks the vowel i',
    transliteration: 'y / i', similarTo: ['ו'],
    exampleWord: { hebrew: 'יֶלֶד', transliteration: 'yeled', english: 'child' },
  },
  {
    id: 'kaf', letter: 'כ', name: 'Kaf', nameHebrew: 'כַּף', sound: 'k as in "kite"; throaty kh without the dot',
    transliteration: 'k / kh', finalForm: 'ך', similarTo: ['ב', 'ק'],
    note: 'With a dagesh (כּ) it is "k"; without (כ) it is "kh" (called Khaf), like Chet.',
    exampleWord: { hebrew: 'כֶּלֶב', transliteration: 'kelev', english: 'dog' },
  },
  {
    id: 'lamed', letter: 'ל', name: 'Lamed', nameHebrew: 'לָמֶד', sound: 'l as in "lamp"',
    transliteration: 'l',
    exampleWord: { hebrew: 'לֶחֶם', transliteration: 'lechem', english: 'bread' },
  },
  {
    id: 'mem', letter: 'מ', name: 'Mem', nameHebrew: 'מֵם', sound: 'm as in "mother"',
    transliteration: 'm', finalForm: 'ם', similarTo: ['ט', 'ס'],
    exampleWord: { hebrew: 'מַיִם', transliteration: 'mayim', english: 'water' },
  },
  {
    id: 'nun', letter: 'נ', name: 'Nun', nameHebrew: 'נוּן', sound: 'n as in "no"',
    transliteration: 'n', finalForm: 'ן', similarTo: ['ג', 'כ'],
    exampleWord: { hebrew: 'נֵר', transliteration: 'ner', english: 'candle' },
  },
  {
    id: 'samech', letter: 'ס', name: 'Samech', nameHebrew: 'סָמֶךְ', sound: 's as in "sun"',
    transliteration: 's', similarTo: ['ם'],
    exampleWord: { hebrew: 'סֵפֶר', transliteration: 'sefer', english: 'book' },
  },
  {
    id: 'ayin', letter: 'ע', name: 'Ayin', nameHebrew: 'עַיִן', sound: 'Silent in modern Hebrew; carries a vowel like Alef',
    transliteration: "' (silent)", similarTo: ['א', 'צ'],
    exampleWord: { hebrew: 'עַיִן', transliteration: 'ayin', english: 'eye' },
  },
  {
    id: 'pe', letter: 'פ', name: 'Pe', nameHebrew: 'פֵּא', sound: 'p as in "pen"; f as in "fun" without the dot',
    transliteration: 'p / f', finalForm: 'ף',
    note: 'With a dagesh (פּ) it is "p"; without (פ) it is "f" (called Fe).',
    exampleWord: { hebrew: 'פֶּרַח', transliteration: 'perach', english: 'flower' },
  },
  {
    id: 'tsadi', letter: 'צ', name: 'Tsadi', nameHebrew: 'צָדִי', sound: 'ts as in "cats"',
    transliteration: 'ts', finalForm: 'ץ', similarTo: ['ע'],
    exampleWord: { hebrew: 'צֶבַע', transliteration: 'tseva', english: 'colour' },
  },
  {
    id: 'kuf', letter: 'ק', name: 'Kuf', nameHebrew: 'קוֹף', sound: 'k as in "kite" (same sound as Kaf)',
    transliteration: 'k', similarTo: ['כ'],
    exampleWord: { hebrew: 'קָפֶה', transliteration: 'kafe', english: 'coffee' },
  },
  {
    id: 'resh', letter: 'ר', name: 'Resh', nameHebrew: 'רֵישׁ', sound: 'Guttural r, like the French r',
    transliteration: 'r', similarTo: ['ד'],
    exampleWord: { hebrew: 'רְחוֹב', transliteration: 'rechov', english: 'street' },
  },
  {
    id: 'shin', letter: 'ש', name: 'Shin', nameHebrew: 'שִׁין', sound: 'sh as in "shoe"; s as in "sun" with the dot on the left',
    transliteration: 'sh / s',
    note: 'Dot on the right (שׁ) is Shin, "sh"; dot on the left (שׂ) is Sin, "s".',
    exampleWord: { hebrew: 'שָׁלוֹם', transliteration: 'shalom', english: 'hello, peace' },
  },
  {
    id: 'tav', letter: 'ת', name: 'Tav', nameHebrew: 'תָּו', sound: 't as in "top"',
    transliteration: 't', similarTo: ['ה', 'ח', 'ט'],
    exampleWord: { hebrew: 'תּוֹדָה', transliteration: 'toda', english: 'thank you' },
  },
];

export const FINAL_FORMS: readonly string[] = ALPHABET.flatMap((l) => (l.finalForm ? [l.finalForm] : []));

export const NIKUD: readonly NikudMark[] = [
  { id: 'kamatz', name: 'Kamatz', nameHebrew: 'קָמָץ', sign: 'בָ', sound: 'a as in "father"', exampleSyllable: { hebrew: 'מָ', transliteration: 'ma' } },
  { id: 'patach', name: 'Patach', nameHebrew: 'פַּתָּח', sign: 'בַ', sound: 'a as in "father" (same as Kamatz)', exampleSyllable: { hebrew: 'דַ', transliteration: 'da' } },
  { id: 'tzere', name: 'Tzere', nameHebrew: 'צֵרֵי', sign: 'בֵ', sound: 'e as in "bed"', exampleSyllable: { hebrew: 'לֵ', transliteration: 'le' } },
  { id: 'segol', name: 'Segol', nameHebrew: 'סֶגּוֹל', sign: 'בֶ', sound: 'e as in "bed" (same as Tzere)', exampleSyllable: { hebrew: 'סֶ', transliteration: 'se' } },
  { id: 'chirik', name: 'Chirik', nameHebrew: 'חִירִיק', sign: 'בִ', sound: 'i as in "ski"', exampleSyllable: { hebrew: 'מִי', transliteration: 'mi' } },
  { id: 'cholam', name: 'Cholam', nameHebrew: 'חוֹלָם', sign: 'בֹ', sound: 'o as in "more" (also written וֹ)', exampleSyllable: { hebrew: 'לוֹ', transliteration: 'lo' } },
  { id: 'kubutz', name: 'Kubutz', nameHebrew: 'קֻבּוּץ', sign: 'בֻ', sound: 'u as in "flu"', exampleSyllable: { hebrew: 'קֻ', transliteration: 'ku' } },
  { id: 'shuruk', name: 'Shuruk', nameHebrew: 'שׁוּרוּק', sign: 'בוּ', sound: 'u as in "flu" (same as Kubutz, written with Vav)', exampleSyllable: { hebrew: 'קוּ', transliteration: 'ku' } },
  { id: 'shva', name: 'Shva', nameHebrew: 'שְׁוָא', sign: 'בְ', sound: 'Silent, or a very short e', exampleSyllable: { hebrew: 'שְׁ', transliteration: "sh'" } },
];
