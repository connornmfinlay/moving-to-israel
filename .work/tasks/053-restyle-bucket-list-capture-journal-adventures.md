# Restyle Bucket list, Quick capture, Journal and Adventures
Status: todo

## Goal
Apply the design system from task 050 to the "excitement" screens so they feel warm and inviting.

## Acceptance criteria
- Bucket list: category Chips filter/picker, items as Cards with photo thumbnail (rounded) or category icon, done state, "Things I'm excited about" view visually distinct (e.g. highlighted cards)
- Quick capture modal: clean sheet with segmented task/bucket toggle, TextField, category Chips, primary Save / ghost Cancel
- Journal: entry cards with date badge; story view as a vertical timeline with month headers
- Adventures (First 100 Days): progress header card (X/30 with bar), checklist rows with round Checkbox
- Use only src/ui primitives and theme tokens (no hard-coded hex colours or ad-hoc font sizes in these files)
- No behaviour changes: same data, actions, accessibility labels and roles; all existing tests pass (adjust a test only if it asserted on removed styling/text, and say why)
- Consistent spacing, clear visual hierarchy, icons where they aid scanning, polished empty states

## Files likely touched
- src/components/LifeList.tsx, src/components/QuickCapture.tsx, src/components/Journal.tsx, src/components/Adventures.tsx, src/components/Photo.tsx, app/life.tsx, app/journal.tsx, app/adventures.tsx

## Out of scope
- Behaviour changes, new features, dark mode
- Changing test assertions other than where visible text/structure legitimately changed

