# Pure date and progress logic
Status: done

## Goal
Pure helpers for countdown and readiness.

## Acceptance criteria
- daysUntil(moveDate), percentReady(tasks), nextUp(tasks, n), tasksThisWeek(tasks, now)
- Overdue and done handling covered by unit tests

## Files likely touched
- src/logic/dates.ts, src/logic/progress.ts, tests/logic.test.ts

## Out of scope
- UI, DB
- Document attachments or vault (never built)

- NOTE: Reviewer: parseDay should reject rollover dates like 2026-02-31 (non-blocking)
