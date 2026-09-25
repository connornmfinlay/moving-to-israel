# Dashboard countdown and progress ring
Status: done

## Goal
Home screen with big days-until countdown and percent-ready ring.

## Acceptance criteria
- Shows days until move and % ready using logic helpers
- react-native-svg ring
- Renders sensibly with zero tasks
- Component test

## Files likely touched
- app/(tabs)/index.tsx, src/components/ProgressRing.tsx, src/components/Countdown.tsx, tests/home.test.tsx

## Out of scope
- Next up, this week lists
- Document attachments or vault (never built)

- NOTE: app/(tabs) does not exist; home is app/index.tsx. Added src/components/Dashboard.tsx as testable presentational seam. Added deps react-native-svg (expo install) and devDep @testing-library/react-native.
