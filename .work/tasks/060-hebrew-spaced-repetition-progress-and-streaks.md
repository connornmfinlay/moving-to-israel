# Hebrew spaced repetition, progress and streaks
Status: done

## Goal
Real learning needs scheduling and progress: a Leitner-style spaced-repetition engine, per-item progress and daily activity for streaks.

## Acceptance criteria
- Schema + migration: `hebrew_progress` (item_id text pk, box int 0-5, due_date YYYY-MM-DD, correct int, wrong int, last_reviewed_at text) and `hebrew_activity` (date YYYY-MM-DD pk, reviews int, correct int, typing_chars int, typing_ms int, typing_errors int)
- Pure src/logic/srs.ts: `review(progress | null, grade: 'again' | 'hard' | 'good' | 'easy', today)` -> new progress (box up/down, intervals e.g. 0,1,3,7,14,30 days); `dueItems(allIds, progressRows, today, { newPerDay, maxReviews })` -> ordered queue (overdue first, then new items up to newPerDay); `isLearned(progress)` (box >= 3); `streak(activityRows, today)` -> current and longest streak (a day counts if reviews > 0 or typing_chars > 0)
- Repository src/db/repos/hebrewProgress.ts: get/list/upsert progress, recordActivity(date, delta) that increments counters, listActivity(range)
- Migrate the meaning of existing `hebrew_learned`: learned phrases count as learned (e.g. seed progress rows at box 3 on first use, idempotently) — keep the table
- Tests: scheduling transitions, due queue ordering and limits, streak across gaps and today-not-yet-practised, repo round trips, activity increments, legacy seeding idempotent

## Files likely touched
- src/db/schema.ts, drizzle/*, src/logic/srs.ts, src/db/repos/hebrewProgress.ts, src/db/repos/index.ts, tests/srs.test.ts, tests/repos.test.ts, tests/db.test.ts

## Out of scope
- UI (062/063/065)

- NOTE: Migration 0012_hebrew_progress added; if parallel tasks also generated 0012, renumber at merge. seedFromLearned is exposed on the repo but not yet called on app start (UI tasks 062/063/065 should call it before building the queue).
