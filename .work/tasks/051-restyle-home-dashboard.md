# Restyle Home dashboard
Status: todo

## Goal
Make the dashboard the polished, warm hero screen of the app using the design system from task 050.

## Acceptance criteria
- Greeting + date header; countdown as a hero card (primary background, large white number, "days until your move", destination city if available)
- Progress ring and "X of Y tasks done" in a stats card; ring colours from theme
- Milestones as a compact horizontal or vertical timeline with done/upcoming states
- Next up / This week as cards of ListRows (category icon, deadline subtitle, overdue in danger colour)
- Phrase of the day card (Hebrew large, RTL), Settings and See timeline links, Ask chip, Settling In mode (Day N, adventures progress) all restyled consistently
- Use only src/ui primitives and theme tokens (no hard-coded hex colours or ad-hoc font sizes in these files)
- No behaviour changes: same data, actions, accessibility labels and roles; all existing tests pass (adjust a test only if it asserted on removed styling/text, and say why)
- Consistent spacing, clear visual hierarchy, icons where they aid scanning, polished empty states

## Files likely touched
- src/components/Dashboard.tsx, src/components/Countdown.tsx, src/components/ProgressRing.tsx, src/components/TaskRow.tsx, src/components/AskChip.tsx, app/index.tsx

## Out of scope
- Behaviour changes, new features, dark mode
- Changing test assertions other than where visible text/structure legitimately changed

