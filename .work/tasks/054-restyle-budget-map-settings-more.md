# Restyle Budget, Map, Settings and More hub
Status: done

## Goal
Apply the design system from task 050 to the utility screens.

## Acceptance criteria
- Budget: summary card (target, spent, estimated remaining, headroom/over in success/danger), category sections with totals, item rows, add form as a card with TextFields and category Chips
- Map: map in a rounded card with shadow, category filter Chips, place list as ListRows with category icons and photo thumbnails, add-place form card
- Settings: grouped iOS-style sections (Profile, Move, Circumstances) with TextFields and Chips/segmented choices, primary Save button
- More hub: grouped ListRows with a distinct tinted icon per destination and chevrons
- Use only src/ui primitives and theme tokens (no hard-coded hex colours or ad-hoc font sizes in these files)
- No behaviour changes: same data, actions, accessibility labels and roles; all existing tests pass (adjust a test only if it asserted on removed styling/text, and say why)
- Consistent spacing, clear visual hierarchy, icons where they aid scanning, polished empty states

## Files likely touched
- src/components/Budget.tsx, src/components/PlacesMap.tsx, src/components/Settings.tsx, src/components/MoreHub.tsx, app/budget.tsx, app/map.tsx, app/settings.tsx, app/more.tsx

## Out of scope
- Behaviour changes, new features, dark mode
- Changing test assertions other than where visible text/structure legitimately changed


- NOTE: Added optional accessibilityLabel to ui/Chip and accessibilityRole ('button'|'link') to ui/ListRow so existing a11y labels/roles are preserved; no test changes.
