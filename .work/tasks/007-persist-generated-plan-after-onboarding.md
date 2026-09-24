# Persist generated plan after onboarding
Status: todo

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
