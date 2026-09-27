# Fix flaky test timeouts
Status: todo

## Goal
Several runs have failed on a 5s timeout in tests/task-detail.test.tsx (also once in forgetting and the milestones dashboard test), then passed on rerun. Make the suite reliable.

## Acceptance criteria
- Find why those tests are slow on a cold or loaded run (e.g. heavy module loading per test, real timers, awaiting unresolved promises) and fix the cause; raising the jest timeout only as a documented last resort
- `scripts/check.sh` passes 5 runs in a row, including one with the jest cache cleared (`npx jest --clearCache` first)

## Files likely touched
- tests/task-detail.test.tsx, tests/forgetting.test.tsx, tests/milestones.test.tsx, jest config

## Out of scope
- Production code changes unless a real bug causes the slowness
