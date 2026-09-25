# Reminder follow-ups: foreground handler, reschedule on undone, Android config
Status: done

## Goal
Close gaps left by task 013.

## Acceptance criteria
- setNotificationHandler configured once at startup so reminders show while app is open
- Un-marking a task done reschedules its future reminder (stores new id)
- expo-notifications plugin / Android channel configured in app.json
- Route-level test for reschedule logic in app/tasks/[id].tsx (clear cancels, change replaces, failed schedule still saves)

## Files likely touched
- app/_layout.tsx, app/tasks/index.tsx, app.json, src/notifications/index.ts, tests/tasks.test.tsx, tests/task-detail.test.tsx

## Out of scope
- Milestone notifications

- NOTE: Reviewer: race if task re-marked done before replace resolves; re-check done before storing id (non-blocking)
