# Plan fallback when aliyah question is skipped
Status: done

## Goal
If makingAliyah is null, the plan currently drops visa/status, arrival housing, health cover and flight tasks. Keep those essentials.

## Acceptance criteria
- With makingAliyah null, the plan still includes generic visa/status, arrival housing, health cover and flight tasks
- Tests cover the skipped-aliyah profile

## Files likely touched
- src/plan/templates.ts, tests/plan.test.ts

## Out of scope
- Rewording template content; other rule changes
