# Pure budget totals logic
Status: todo

## Goal
Pure functions for the budget screen, with the emphasis on estimated cost remaining, not only spend.

## Acceptance criteria
- src/logic/budget.ts exporting:
  - `budgetTotals(items)` -> { estimated, spent, remaining } where remaining = sum over items of max(estimate - spent, 0)
  - `totalsByCategory(items)` -> per-category totals of the same shape, only categories that have items, stable category order
  - `targetStatus(target, totals)` -> { headroom: target - (spent + remaining), over: boolean } or null when target is null
- Items are plain `{ category, estimate, spent }` (no DB import)
- Unit tests in tests/logic.test.ts or tests/budget.test.ts covering empty list, overspent item (remaining 0 for it), null target, over-target

## Files likely touched
- src/logic/budget.ts, tests/budget.test.ts

## Out of scope
- UI, DB
