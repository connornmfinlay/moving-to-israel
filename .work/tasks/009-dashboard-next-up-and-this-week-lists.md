# Dashboard Next up and This week lists
Status: done

## Goal
Add top-3 next-up tasks and this-week list to the dashboard.

## Acceptance criteria
- Next up shows 3 most urgent open tasks
- This week lists tasks due within 7 days
- Tapping a task opens its detail route
- Component test

## Files likely touched
- app/(tabs)/index.tsx, src/components/TaskRow.tsx, tests/home-lists.test.tsx

## Out of scope
- Task detail screen
- Document attachments or vault (never built)

- NOTE: Dashboard is app/index.tsx + src/components/Dashboard.tsx (no (tabs) dir). Rows push /tasks/[id]; that route does not exist yet (detail screen out of scope).
