# Timeline screen
Status: todo

## Goal
Visual vertical timeline of the move.

## Acceptance criteria
- app/timeline.tsx + presentational src/components/Timeline.tsx
- Vertical line with a node per phase, "You are here" marker on the current phase, past phases muted
- Under each phase: its date range, open/done task count, and task rows (tap opens /tasks/<id>)
- Unscheduled group at the end; friendly empty state when no move date (link to /settings)
- "Timeline" entry appended to the More hub list; also a "See timeline" link on the dashboard
- Component tests: current marker, tasks under the right phase, empty state

## Files likely touched
- app/timeline.tsx, src/components/Timeline.tsx, src/components/Dashboard.tsx, app/index.tsx, the More hub list file, tests/timeline-screen.test.tsx

## Out of scope
- Drag to reschedule
