# Journal screen and "Your move to Israel" story view
Status: todo

## Goal
UI for the moving journal.

## Acceptance criteria
- app/journal.tsx + presentational src/components/Journal.tsx
- Add an entry: date (defaults to today, validated with src/logic/dates.ts), title (prompt chips from JOURNAL_PROMPTS prefill the title), optional body; delete an entry
- Two views: "Entries" (newest first) and "Your move to Israel" (storyTimeline: month headers, relative labels)
- "Journal" entry appended to the More hub list
- Component tests: add via prompt chip, invalid date error, story view shows month headers and relative labels

## Files likely touched
- app/journal.tsx, src/components/Journal.tsx, the More hub list file, tests/journal-screen.test.tsx

## Out of scope
- Sharing/export, photos
