# Task reminders with local notifications
Status: done

## Goal
Schedule local notification for a task reminder.

## Acceptance criteria
- Set/clear reminder in task detail
- expo-notifications scheduling wrapped in src/notifications, permission requested lazily
- Notification id stored and cancelled on clear/done
- Wrapper unit tested with mock

## Files likely touched
- src/notifications/index.ts, app/tasks/[id].tsx, tests/notifications.test.ts

## Out of scope
- Milestones
- Document attachments or vault (never built)

- NOTE: Follow-ups: set Notifications.setNotificationHandler so reminders show while app is foregrounded; un-marking a task done does not reschedule its reminder; Android may want an expo-notifications config plugin/channel in app.json.
