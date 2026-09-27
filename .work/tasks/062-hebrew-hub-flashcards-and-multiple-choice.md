# Hebrew hub, flashcards and multiple choice
Status: done

## Goal
Turn the Hebrew screen into a learning hub with spaced-repetition practice.

## Acceptance criteria
- /hebrew hub (app/hebrew/index.tsx + component): header card with streak, items learned (isLearned), reviews due today; "Start today's review" primary button; mode cards linking to Flashcards, Multiple choice, Typing (/hebrew/typing), Alphabet (/hebrew/alphabet); topic grid (icon, label, level, progress bar learned/total) with "Now" badge for currentTopics
- /hebrew/topic/[id]: topic detail listing items (Hebrew RTL large, transliteration, English, notes, m/f forms when present) with SpeakButton (task 064) and a "Practise this topic" button
- /hebrew/practice?mode=flashcards|choice&topic=optional: session of up to 20 items from dueItems (or the topic); Flashcards: show Hebrew (or English, direction toggle), tap to reveal, grade Again/Hard/Good/Easy; Multiple choice: prompt + 4 options (distractors from same topic), immediate feedback, grade derived from correctness; each answer updates progress via repo and records activity; end-of-session summary (correct %, streak)
- Legacy manual learned toggle removed from UI (progress replaces it) but data kept
- Uses src/ui primitives/tokens; tests: hub shows due count/streak, flashcard grading updates progress, multiple choice correct/incorrect flow, topic screen lists items

## Files likely touched
- app/hebrew/index.tsx, app/hebrew/topic/[id].tsx, app/hebrew/practice.tsx, src/components/Hebrew.tsx (or split into HebrewHub.tsx, HebrewTopic.tsx, HebrewPractice.tsx), tests/hebrew-screen.test.tsx, tests/hebrew-practice.test.tsx

## Out of scope
- Typing trainer (063), dashboard card (065)
