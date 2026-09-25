# Persist generated plan after onboarding
Status: done

## Goal
On onboarding completion generate and save the plan, then go to dashboard.

## Acceptance criteria
- Tasks and subtasks inserted with computed deadlines
- Idempotent: not regenerated on relaunch
- Test with in-memory DB

## Files likely touched
- src/plan/persist.ts, app/onboarding.tsx, tests/persist.test.ts

## Out of scope
- Dashboard UI, milestones
- Document attachments or vault (never built)

- NOTE: persistPlan inserts are not wrapped in a transaction; a crash mid-insert leaves a partial plan that the idempotency guard (any task exists) then keeps. Consider db.transaction with tx-aware repos.
