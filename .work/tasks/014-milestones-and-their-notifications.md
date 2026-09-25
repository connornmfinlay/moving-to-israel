# Milestones and their notifications
Status: done

## Goal
Generate and show milestones from move date.

## Acceptance criteria
- Milestones: 3 months, 1 month, 1 week, moving day, first month in Israel
- Shown on dashboard with done/upcoming state
- Local notifications scheduled for each future milestone
- Tests for date computation

## Files likely touched
- src/logic/milestones.ts, src/plan/persist.ts, app/index.tsx + src/components/Dashboard.tsx (no (tabs) group), tests/milestones.test.ts

## Out of scope
- Full timeline visualisation
- Document attachments or vault (never built)

- NOTE: Reviewer: milestone notification ids are discarded; store them when move date becomes editable
