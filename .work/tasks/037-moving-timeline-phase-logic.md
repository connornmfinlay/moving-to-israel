# Moving timeline phase logic
Status: done

## Goal
Pure logic for the visual moving timeline (feature 4): Now -> 3 months -> 1 month -> 2 weeks -> final week -> Moving Day -> Week 1 -> Month 1 -> Month 3.

## Acceptance criteria
- src/logic/timeline.ts: `timelinePhases(moveDate, now)` returns ordered phases, each { key, label, start, end (YYYY-MM-DD, inclusive), state: 'past' | 'current' | 'future' }; phases are contiguous with no gaps/overlaps: more than 3 months out, 3 months–1 month, 1 month–2 weeks, 2 weeks–1 week, final week, moving day, week 1 after, rest of month 1, months 2–3. Reuse the month-shift approach from src/logic/milestones.ts (export a helper rather than duplicating)
- `assignToPhases(phases, tasks)` puts each task into the phase containing its deadline; undated tasks go into an "Unscheduled" group; overdue open tasks go to the current phase
- Empty array when moveDate is missing/invalid
- Unit tests: phase boundaries around month ends, current phase detection, assignment incl. undated and overdue

## Files likely touched
- src/logic/timeline.ts, src/logic/milestones.ts (export helper only), tests/timeline.test.ts

## Out of scope
- UI

- NOTE: tests/milestones.test.tsx 'shows milestones with done and upcoming state' failed once when run alone with timeline.test.ts, passed on reruns; possibly flaky.
