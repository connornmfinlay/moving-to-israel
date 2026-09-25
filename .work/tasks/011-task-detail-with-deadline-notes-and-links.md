# Task detail with deadline, notes and links
Status: done

## Goal
Detail screen to view/edit a task.

## Acceptance criteria
- Edit title, deadline, notes
- Add/remove/open links (URLs only)
- Saves via repo
- Component test

## Files likely touched
- app/tasks/[id].tsx (route /tasks/<id>, already linked from the dashboard), tests/task-detail.test.tsx

## Out of scope
- Subtasks, reminders, attachments
- Document attachments or vault (never built)

- NOTE: isCalendarDate accepts impossible dates like 2027-02-30 (format-only check); consider a round-trip check in src/logic/dates.ts.
