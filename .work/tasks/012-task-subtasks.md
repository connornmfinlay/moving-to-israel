# Task subtasks
Status: done

## Goal
Subtask list within task detail.

## Acceptance criteria
- Add, toggle, delete subtasks
- Parent progress shown as n/m
- Test

## Files likely touched
- app/task/[id].tsx, src/components/Subtasks.tsx, tests/subtasks.test.tsx

## Out of scope
- Reminders
- Document attachments or vault (never built)

- NOTE: Reviewer: subtask toggle uses render-time state; rapid double tap can write same value (non-blocking)
