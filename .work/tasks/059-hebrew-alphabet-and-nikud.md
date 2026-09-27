# Hebrew alphabet and nikud
Status: done

## Goal
Learn to read: the 22 letters, 5 final forms and basic vowel marks.

## Acceptance criteria
- src/hebrew/alphabet.ts: each letter { id, letter, name (e.g. Alef), nameHebrew, sound (English description), transliteration, finalForm?, similarTo? (commonly confused letters, e.g. ב/כ, ד/ר, ה/ח/ת, ו/ז, ס/ם), exampleWord { hebrew, transliteration, english } }; notes for letters with dagesh variants (בּ/ב, כּ/כ, פּ/פ, שׁ/שׂ)
- Nikud basics: kamatz/patach, tzere/segol, chirik, cholam, kubutz/shuruk, shva with sounds and an example syllable
- app/hebrew/alphabet.tsx + src/components/HebrewAlphabet.tsx: letters grid (large letter, name), tap opens a detail card (sound, final form, example word, confusable letters); a Nikud section; built with src/ui primitives and theme tokens
- Do not add links from the Hebrew hub (task 062 does that); the route just needs to exist
- If app/hebrew is still a single file when you start (task 058 moves it), create only src/components/HebrewAlphabet.tsx + app/hebrew/alphabet.tsx; do not touch app/hebrew.tsx
- Tests: data completeness (22 letters, 5 finals, unique ids), grid renders, tapping a letter shows its details

## Files likely touched
- src/hebrew/alphabet.ts, src/components/HebrewAlphabet.tsx, app/hebrew/alphabet.tsx, tests/hebrew-alphabet.test.tsx

## Out of scope
- Audio (064), quizzes on letters (063 typing covers keyboard letters)
