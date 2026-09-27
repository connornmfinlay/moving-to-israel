# Cleanup: capture category picker and onboarding name
Status: todo

## Goal
Close task 005 and 016 notes.

## Acceptance criteria
- Quick capture lets the user pick a task category (default home-admin) or bucket category (default wishes)
- Onboarding asks for a first name (optional, skippable) instead of saving ''
- Dashboard greets by name when present
- Tests updated

## Files likely touched
- src/components/QuickCapture.tsx, src/onboarding/questions.ts, app/onboarding.tsx, src/components/Dashboard.tsx, tests/capture.test.tsx, tests/onboarding.test.tsx, tests/home.test.tsx

## Out of scope
- Other features
