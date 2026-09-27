# Weave assistant entry points into screens
Status: todo

## Goal
The assistant should be woven through the product, not a separate page.

## Acceptance criteria
- Dashboard: "Ask: What's left before I fly?" chip; Tasks screen: per-category "Ask about <category>" action; Bucket list: "Give me three fun things to plan"; Budget: "What costs am I missing?"
- Each opens /forgetting with `q` prefilled (task 045)
- Tests assert the links route with the right q

## Files likely touched
- src/components/Dashboard.tsx, src/components/TaskList.tsx, src/components/LifeList.tsx, src/components/Budget.tsx, their app routes, related tests

## Out of scope
- Sending budget amounts to the AI
