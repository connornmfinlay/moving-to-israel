# App navigation between main screens
Status: done

## Goal
Screens like /tasks exist but nothing links to them. Add simple navigation between the main screens.

## Acceptance criteria
- Home, Tasks, Bucket list, Remember and Assistant screens (whichever exist) reachable from a tab bar or header links
- Existing routes (/tasks, /tasks/<id>) keep working; onboarding redirect on first launch unchanged
- Test that the navigation entries render

## Files likely touched
- app/_layout.tsx, tests/navigation.test.tsx

## Out of scope
- Styling polish, new screens
