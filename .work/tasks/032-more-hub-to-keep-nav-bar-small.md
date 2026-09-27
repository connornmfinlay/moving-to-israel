# "More" hub to keep the nav bar small
Status: done

## Goal
Several new screens are coming (map, journal, timeline, Hebrew, first 100 days). Keep the bottom bar at 5 entries and move secondary screens into a "More" hub.

## Acceptance criteria
- Nav bar: Home, Tasks, Bucket list, Assistant, More
- /more screen lists links to Budget and Settings now; defined as a data list (label, route, short description) so later tasks just append an entry
- The More tab is shown active on /more and on any route listed in the hub (e.g. /budget, /settings)
- tests/navigation.test.tsx updated; test for the hub list rendering and navigating

## Files likely touched
- src/components/NavBar.tsx, app/more.tsx, src/components/MoreHub.tsx, tests/navigation.test.tsx

## Out of scope
- New feature screens
