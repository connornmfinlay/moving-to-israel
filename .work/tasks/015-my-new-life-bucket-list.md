# My new life bucket list
Status: done

## Goal
Tab for excitement items with an 'excited about' view.

## Acceptance criteria
- Add items with category (places, restaurants, neighbourhoods, hikes, beaches, people, activities, events, wishes)
- Toggle done
- Things I'm excited about view lists open items
- Component test

## Files likely touched
- app/life.tsx (no (tabs) group; route /life), tests/life.test.tsx

## Out of scope
- Photos, map, quick capture
- Document attachments or vault (never built)

- NOTE: No tab navigator exists; /life is not linked from Home yet. Toggle in app/life.tsx reads list() to find the item; a repo toggleDone like tasks has would be cleaner.

- NOTE: Reviewer: add repo test for bucket category column + default (non-blocking)
