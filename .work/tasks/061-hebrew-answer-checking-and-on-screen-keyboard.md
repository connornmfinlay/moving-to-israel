# Hebrew answer checking and on-screen Hebrew keyboard
Status: todo

## Goal
Foundations for typing practice: tolerant answer checking and an on-screen keyboard with the standard Israeli (SI-1452) layout so the user learns where letters are.

## Acceptance criteria
- Pure src/logic/hebrewText.ts: `normalizeHebrew(s)` (strip nikud/cantillation U+0591–U+05C7, geresh/gershayim normalised, punctuation removed, whitespace collapsed, trimmed); `checkAnswer(expected, typed)` -> { correct, closeness 0-1, diff: [{ char, status: 'ok' | 'wrong' | 'missing' | 'extra' }] } with a small typo tolerance flag (`almost` when edit distance 1 on phrases longer than 4 chars); `finalFormHint` detecting a non-final letter used at word end (כ/ך, מ/ם, נ/ן, פ/ף, צ/ץ) so feedback can say "use final form"
- src/hebrew/keyboard.ts: the standard Hebrew layout as rows with the Latin key each letter sits on (e.g. ש on A, ד on S, ג on D, כ on F, ע on G, י on H, ח on J, ל on K, ך on L, ף on ;), including top row (/ ' ק ר א ט ו ן ם פ) and bottom row (ז ס ב ה נ מ צ ת ץ); helpers `keyForLetter`, `letterForKey`
- src/components/HebrewKeyboard.tsx: on-screen keyboard rendering that layout (3 letter rows + space + backspace), `onKey(letter)`, `onBackspace`, optional `highlight` letter (hint), optional `showLatin` labels under letters; styled with src/ui tokens; accessible labels (letter names)
- Tests: normalisation cases, checkAnswer correct/almost/wrong/diff, final-form hint, layout completeness (all 27 letter forms present exactly once), key mapping both ways, keyboard press/highlight rendering

## Files likely touched
- src/logic/hebrewText.ts, src/hebrew/keyboard.ts, src/components/HebrewKeyboard.tsx, tests/hebrew-text.test.ts, tests/hebrew-keyboard.test.tsx

## Out of scope
- Typing trainer screen (063)
