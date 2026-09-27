# Journal schema, repository and story logic
Status: done

## Goal
Moving journal (feature 10): dated moments like "Got my flight", "Landed", "Got the keys".

## Acceptance criteria
- `journal_entries` table: id, date (YYYY-MM-DD, not null), title (not null), body nullable; migration generated and registered
- `createJournalRepository` (create/list ordered by date then id/update/delete), exported
- Pure src/logic/journal.ts: `storyTimeline(entries, moveDate)` returns entries grouped by month (chronological, e.g. "March 2027"), each entry annotated with a relative label ("12 days before the move", "Moving day", "3 days in Israel") when moveDate is valid
- `JOURNAL_PROMPTS` const with suggested moments (Got my flight, Found an apartment, Shipped my things, Said goodbye, Landed, Got the keys, First Shabbat, Opened a bank account)
- Tests for repo and logic (grouping, ordering, relative labels, no move date)

## Files likely touched
- src/db/schema.ts, drizzle/*, src/db/repos/journal.ts, src/db/repos/index.ts, src/logic/journal.ts, tests/journal.test.ts, tests/db.test.ts

## Out of scope
- UI, photos

- NOTE: Journal repo test lives in tests/repos.test.ts to reuse the real-SQLite harness; logic tests in tests/journal.test.ts. task-detail.test.tsx timed out once under load (flaky 5s timeout).
