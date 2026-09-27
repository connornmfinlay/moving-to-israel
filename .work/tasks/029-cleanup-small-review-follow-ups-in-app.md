# Cleanup: small review follow-ups in app code
Status: todo

## Goal
Close the non-blocking notes left by earlier reviews (tasks 012, 015, 024).

## Acceptance criteria
- Reminder reschedule race (task 024 note): when a task is un-marked done and the reschedule resolves after the task was marked done again, the new notification is cancelled and its id not stored. Test covers it.
- Subtask toggle (task 012 note): toggling reads current state from the repo (or uses functional state) so a rapid double tap flips twice rather than writing the same value. Test covers it.
- Bucket items (task 015 note): add `toggleDone(id)` to the bucketItems repo like the tasks repo has, use it in app/life.tsx; repo test for toggleDone and for category default 'wishes'.
- Existing tests keep passing.

## Files likely touched
- app/tasks/index.tsx or app/tasks/[id].tsx (wherever the undone reschedule lives), src/components/Subtasks.tsx, src/db/repos/bucketItems.ts, app/life.tsx, tests/tasks.test.tsx, tests/subtasks.test.tsx, tests/repos.test.ts

## Out of scope
- Proxy worker, milestones, new features
