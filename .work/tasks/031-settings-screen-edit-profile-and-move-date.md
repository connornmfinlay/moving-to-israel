# Settings screen: edit profile and move date
Status: done

## Goal
The move date and onboarding answers cannot be changed after onboarding, and milestone notification ids are discarded (task 014 note). Add a settings screen that edits them and keeps milestone notifications in sync.

## Acceptance criteria
- /settings route (app/settings.tsx + presentational component) editing name, move date, destination city and the other onboarding answers; invalid dates rejected inline (use parseDay/isCalendarDate from src/logic/dates.ts)
- Milestone notification ids are persisted (e.g. a nullable notification id column on the milestones table, or a small key-value store; generate a migration if schema changes)
- Changing the move date cancels previously scheduled milestone notifications and schedules new ones, storing the new ids; onboarding's scheduleMilestones stores ids too
- Changing answers does NOT regenerate or delete the existing plan
- Reachable from the dashboard via a small "Settings" link (header or dashboard row)
- Tests: settings saves profile, move-date change cancels old ids and stores new ones, invalid date error

## Files likely touched
- app/settings.tsx, src/components/Settings.tsx, src/plan/persist.ts, src/db/schema.ts, drizzle/*, src/db/repos/milestones.ts, app/index.tsx or src/components/Dashboard.tsx, tests/settings.test.tsx

## Out of scope
- Regenerating the plan from new answers, budget target (already on Budget screen)
