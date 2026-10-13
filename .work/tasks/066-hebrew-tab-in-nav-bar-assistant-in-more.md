# Hebrew tab in nav bar, Assistant in More
Status: done

## Goal
The user wants Hebrew learning as one of the main bottom-bar buttons, and the Assistant moved into the More menu.

## Acceptance criteria
- Bottom bar (NAV_ITEMS) is: Home, Tasks, Bucket list, Hebrew (`/hebrew`, a language-style Ionicon with outline/active variants), More. Still 5 tabs; `NavRoute` has `/hebrew` instead of `/forgetting`
- Hebrew tab is active on `/hebrew` and every nested route (`/hebrew/typing`, `/hebrew/topic/x`, ...)
- MORE_ITEMS no longer has Hebrew; it gains Assistant (`/forgetting`, sparkles icon, a one-line description, a sensible group). `MoreRoute` updated to match
- More tab is active on `/forgetting`; it is not active on `/hebrew`
- Existing links into the assistant and Hebrew (dashboard cards, AskChip etc.) keep working unchanged
- tests/navigation.test.tsx updated for the new tabs, More list and active states

## Files likely touched
- src/components/NavBar.tsx, src/components/MoreHub.tsx, tests/navigation.test.tsx

## Out of scope
- Renaming the `/forgetting` route or changing the Assistant or Hebrew screens themselves
