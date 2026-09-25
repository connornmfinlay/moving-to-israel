# Remember quick capture
Status: done

## Goal
Quick capture input turning text into a task, bucket item, or dated reminder.

## Acceptance criteria
- Global add button opens capture sheet
- User picks target: task (optional date), bucket item
- Saved via repos and appears in relevant list
- Test

## Files likely touched
- src/components/QuickCapture.tsx, app/_layout.tsx, tests/capture.test.tsx

## Out of scope
- AI parsing
- Document attachments or vault (never built)

- NOTE: Captured tasks default to category 'home-admin' and bucket items to 'wishes'; a category picker could be added later. The date field sets the task deadline, not a timed reminder.
