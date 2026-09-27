# Hebrew dashboard card and daily practice reminder
Status: done

## Goal
Keep the habit going: show Hebrew progress on Home and offer a daily reminder.

## Acceptance criteria
- Dashboard phrase-of-the-day card also shows streak (flame icon) and "N reviews due" with a "Practise" button to /hebrew/practice
- Settings: "Daily Hebrew reminder" toggle + time (default 19:00); schedules a daily repeating local notification ("Keep your streak going — N reviews waiting" or generic text), cancels when off; stored on profile (migration) with notification id
- Tests: dashboard shows streak/due, toggle schedules/cancels, time change reschedules

## Files likely touched
- src/components/Dashboard.tsx, app/index.tsx, src/components/Settings.tsx, app/settings.tsx, src/notifications/index.ts, src/db/schema.ts, drizzle/*, tests/home.test.tsx, tests/settings.test.tsx

## Out of scope
- Push notifications

- NOTE: Reminder body's due count is fixed when the reminder is scheduled (on toggle or time change), so it can go stale. Could re-sync the reminder after practice sessions or on app start.
