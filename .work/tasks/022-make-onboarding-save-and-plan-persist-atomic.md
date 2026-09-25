# Make onboarding save and plan persist atomic
Status: todo

## Goal
saveAnswers + persistPlan in app/onboarding.tsx are not atomic; a mid-save failure leaves a profile and partial plan that never gets completed.

## Acceptance criteria
- Profile save and plan insert run in one db.transaction (repos usable with a transaction handle)
- Test: a failure during plan insert leaves no profile and no tasks

## Files likely touched
- app/onboarding.tsx, src/plan/persist.ts, src/db/repos*, tests/persist.test.ts

## Out of scope
- Other repo refactors
