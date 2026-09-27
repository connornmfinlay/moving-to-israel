# Offer new plan tasks when settings answers change
Status: todo

## Goal
Users who already onboarded won't get tasks for new or changed answers because the plan is only generated once. After saving settings, offer the newly relevant tasks.

## Acceptance criteria
- Pure function (src/plan/): given the updated profile and existing tasks, return generated tasks whose title (after {city} substitution, case-insensitive) is not already in the task list
- After saving settings, if there are any, show a preview list ("N new tasks match your answers") with per-item include toggles and "Add selected" / "Not now"; nothing is added without confirmation
- Added tasks get deadlines from the current move date and their subtasks/links, inserted atomically like persistPlan
- Existing tasks are never removed or changed
- Tests: diff function (dedupe, city substitution), settings flow adds only selected tasks, "Not now" adds nothing

## Files likely touched
- src/plan/persist.ts or new src/plan/diff.ts, src/components/Settings.tsx, app/settings.tsx, tests/settings.test.tsx, tests/plan.test.ts

## Out of scope
- Removing tasks that no longer match, restyling
