# Restyle Tasks list and task detail
Status: todo

## Goal
Apply the design system from task 050 to the task screens.

## Acceptance criteria
- Tasks list: category sections with icon + count headers, rows as ListRows with a round Checkbox, deadline subtitle, overdue highlight, per-category Ask action styled as a small ghost button
- Task detail: title large, grouped cards for deadline/reminder, notes (TextField multiline), links (tappable rows with link icon), subtasks (Checkbox rows with add field), primary/secondary Buttons
- Use only src/ui primitives and theme tokens (no hard-coded hex colours or ad-hoc font sizes in these files)
- No behaviour changes: same data, actions, accessibility labels and roles; all existing tests pass (adjust a test only if it asserted on removed styling/text, and say why)
- Consistent spacing, clear visual hierarchy, icons where they aid scanning, polished empty states

## Files likely touched
- src/components/TaskList.tsx, src/components/TaskDetail.tsx, src/components/Subtasks.tsx, app/tasks/index.tsx, app/tasks/[id].tsx

## Out of scope
- Behaviour changes, new features, dark mode
- Changing test assertions other than where visible text/structure legitimately changed

