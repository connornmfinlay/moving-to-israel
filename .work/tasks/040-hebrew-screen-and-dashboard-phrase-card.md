# Hebrew screen and dashboard phrase card
Status: done

## Goal
Show Hebrew phrases in the app.

## Acceptance criteria
- app/hebrew.tsx + presentational src/components/Hebrew.tsx: topic tabs (current topics first, marked "Now"), phrase cards (Hebrew right-to-left, transliteration, English), tap to mark learned / unlearned, "N words learned" count
- Dashboard shows a small "Phrase of the day" card (Hebrew + transliteration + English) linking to /hebrew
- "Hebrew" entry appended to the More hub list
- Component tests: learned toggle updates count, dashboard card renders phrase of the day

## Files likely touched
- app/hebrew.tsx, src/components/Hebrew.tsx, src/components/Dashboard.tsx, app/index.tsx, the More hub list file, tests/hebrew-screen.test.tsx, tests/home.test.tsx

## Out of scope
- Audio, quizzes
