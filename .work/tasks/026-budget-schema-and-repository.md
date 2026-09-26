# Budget schema and repository
Status: done

## Goal
Storage for the moving budget (docs/PROJECT.md feature 5): a target budget and budget line items.

## Acceptance criteria
- New nullable `budget_target` integer column on `profile` (whole currency units)
- New `budget_items` table: id, title (not null), category (not null; one of flights, deposits, rent, shipping, temporary-accommodation, furniture, living-costs, other), estimate (integer not null default 0), spent (integer not null default 0)
- Migration generated with `npm run db:generate` and registered in drizzle/migrations.js
- `createBudgetItemRepository` in src/db/repos/budgetItems.ts with create/list/update/delete, matching the bucketItems repo style; exported from repos/index.ts
- Profile repo can read/write budgetTarget (existing update path is fine if it already accepts any column)
- Repo tests: create with defaults, list order, update, delete, budgetTarget round trip

## Files likely touched
- src/db/schema.ts, drizzle/*, src/db/repos/budgetItems.ts, src/db/repos/index.ts, tests/repos.test.ts

## Out of scope
- UI, totals logic, multi-currency
