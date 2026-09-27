# First 100 Days: adventures data and settling-in logic
Status: todo

## Goal
Data and logic for Settling In mode (feature 8).

## Acceptance criteria
- `adventures` table: id, title, done (bool default false), done_at nullable; migration generated and registered
- Seed list of 30 adventure challenges in src/settling/adventures.ts (e.g. visit Jerusalem's Old City, find a favourite cafe, learn 100 Hebrew words, first beach day, Shabbat dinner, hike in the north, float in the Dead Sea, shuk visit, ...), seeded idempotently on first use (only when the table is empty)
- Repository: list, toggleDone (sets/clears done_at), seedIfEmpty
- Pure src/logic/settling.ts: `settlingDay(moveDate, now)` -> day number (moving day = Day 1) or null before the move / invalid date; `isSettlingIn` true from Day 1 to Day 100 inclusive
- Tests for seeding idempotency, toggle, and day math (before, day 1, day 100, day 101)

## Files likely touched
- src/db/schema.ts, drizzle/*, src/db/repos/adventures.ts, src/db/repos/index.ts, src/settling/adventures.ts, src/logic/settling.ts, tests/settling.test.ts, tests/db.test.ts

## Out of scope
- UI
