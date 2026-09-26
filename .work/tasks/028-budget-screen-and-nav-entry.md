# Budget screen and nav entry
Status: done

## Goal
A /budget screen showing target, spent, estimated remaining and per-category breakdown, with add/edit of items.

## Acceptance criteria
- app/budget.tsx route plus a presentational src/components/Budget.tsx (testable seam, like Dashboard/LifeList)
- Shows target (editable, blank clears it), totals (spent, estimated remaining, headroom or "over by N"), and items grouped by category using src/logic/budget.ts
- Add an item (title, category picker, estimate, spent); edit estimate/spent of an item; delete an item
- Non-numeric or negative amounts are rejected with an inline message
- "Budget" entry added to NAV_ITEMS in src/components/NavBar.tsx; tests/navigation.test.tsx updated
- Component test: renders totals, add item updates totals, invalid amount shows error

## Files likely touched
- app/budget.tsx, src/components/Budget.tsx, src/components/NavBar.tsx, tests/budget-screen.test.tsx, tests/navigation.test.tsx

## Out of scope
- Currency conversion, charts, AI integration of budget
