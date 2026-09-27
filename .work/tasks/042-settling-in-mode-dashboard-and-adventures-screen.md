# Settling In mode dashboard and adventures screen
Status: done

## Goal
After arrival the app switches to Settling In mode.

## Acceptance criteria
- When isSettlingIn, the dashboard replaces the countdown with "Day N" and "X/30 adventures completed", shows open after-arrival tasks (category after-arrival) as practical setup, plus next 3 open adventures; before the move the dashboard is unchanged
- After day 100 the dashboard shows a "First 100 days complete" summary with adventure count
- app/adventures.tsx + presentational component: list of adventures with toggle done, count header; seeds on first open
- "First 100 Days" entry appended to the More hub list
- Component tests: dashboard before move unchanged, settling mode shows Day N and count, toggle adventure

## Files likely touched
- src/components/Dashboard.tsx, app/index.tsx, app/adventures.tsx, src/components/Adventures.tsx, the More hub list file, tests/settling-screen.test.tsx, tests/home.test.tsx

## Out of scope
- Photos, sharing
