# Cursive Hebrew learning
Status: done

## Goal
The user asked for cursive Hebrew learning. Israelis handwrite in cursive (ktav), whose letters look very different from print, so the app should teach reading it. Unicode has no separate cursive letters, so cursive is shown by rendering normal Hebrew text in a cursive font.

## Acceptance criteria
- Bundle a Hebrew cursive font: add `expo-font` and `@expo-google-fonts/gveret-levin` (OFL) with `npx expo install`; load it once at app start (root layout) and expose the family name as a constant (e.g. `CURSIVE_FONT` in src/hebrew/cursive.ts). Screens must still render if the font has not loaded yet. Jest keeps passing (mock the font loading if needed)
- Data in src/hebrew/cursive.ts: for each of the 22 letters and 5 final forms, a short tip on how the cursive shape differs from print / how to recognise it, plus cursive look-alike groups (e.g. ג/ז, כ/ב, ס/ם, ח/ת, ו/ן, ע/צ). Reuse names/sounds from src/hebrew/alphabet.ts rather than duplicating
- New screen /hebrew/cursive (app/hebrew/cursive.tsx + src/components/HebrewCursive.tsx), title "Cursive", with two chips:
  - Learn: grid of all letters incl. final forms, each tile showing print and cursive side by side; tapping a tile shows a detail card (large print + cursive, name, sound, tip, look-alikes shown in cursive, the letter's example word in print and cursive)
  - Quiz: shows a cursive letter (then, after the letters, short cursive words from the alphabet example words), user picks the matching print form from 4 options; distractors prefer the cursive look-alikes; immediate right/wrong feedback showing print next to cursive; running score and a result card with "Try again" after 10 questions. Question order/options deterministic given an injectable seed/rng for tests
- Hebrew hub gets a "Cursive" practice card (hint like "Read Israeli handwriting") that opens /hebrew/cursive; `HebrewHubTarget` mode union and the routing in app/hebrew/index.tsx updated
- Accessibility labels name letters in English (e.g. "Cursive Alef") so screens are testable without relying on the font
- Uses src/ui primitives/tokens; tests (tests/hebrew-cursive.test.tsx): data covers all 27 forms, learn grid + detail, quiz correct and wrong answers, score/result/try again, hub card opens cursive

## Files likely touched
- package.json, package-lock.json, app/_layout.tsx, src/hebrew/cursive.ts, src/components/HebrewCursive.tsx, app/hebrew/cursive.tsx, src/components/HebrewHub.tsx, app/hebrew/index.tsx, tests/hebrew-cursive.test.tsx, tests/hebrew-screen.test.tsx, __mocks__/ (if a font mock is needed)

## Out of scope
- Handwriting/tracing input, stroke-order animations, SRS scheduling for cursive, a cursive display toggle in other practice modes
