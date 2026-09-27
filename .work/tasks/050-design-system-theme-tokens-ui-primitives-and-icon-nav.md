# Design system: theme tokens, UI primitives and icon nav bar
Status: todo

## Goal
The app works but looks plain. Keep the existing colour scheme (primary blue #2563eb with slate/gray neutrals) and make it look like a polished, professional iOS app. This task builds the shared foundation; later tasks restyle screens with it.

## Acceptance criteria
- src/ui/theme.ts: tokens for colours (primary scale incl. #2563eb, soft primary tint, neutrals for text/secondary text/borders, app background slightly off-white e.g. #f5f7fb, surface white, success/warning/danger), spacing scale (4..40), radii (sm 8, md 12, lg 16, xl 24, pill), typography presets (largeTitle, title, headline, body, callout, caption, overline) using the system font with sensible weights/letter-spacing, and a soft card shadow (iOS shadow + Android elevation)
- src/ui/ primitives, each small and typed: Screen (safe-area aware, background colour, optional scroll, standard padding, optional large title + subtitle), Card (surface, radius lg, shadow, padding; optional onPress), Button (primary / secondary / ghost / destructive, sizes, disabled + loading states, optional icon), Chip (selectable, pill), SectionHeader (title + optional action), ListRow (leading icon in tinted circle, title, subtitle, trailing text/accessory, chevron when pressable), TextField (label, placeholder, error text, multiline), EmptyState (icon, title, message, optional action), Badge, Checkbox (round, animated-free)
- Icons: install @expo/vector-icons via `npx expo install` (Ionicons); jest works (mock if needed)
- NavBar restyled: icon above label for each tab (Home, Tasks, Bucket list, Assistant, More), active tint primary, inactive gray, safe-area bottom padding, hairline top border, white background. Keep accessibilityRole tablist/tab and labels so existing tests pass
- Quick-capture FAB in app/_layout.tsx restyled with an Ionicons "add" icon, shadow, positioned above the nav bar; keep its accessibility label
- Stack header styled consistently in app/_layout.tsx (background, title font weight, tint colour primary, no heavy shadow)
- Short README section or doc comment at top of src/ui/index.ts explaining how screens should use the primitives
- Tests: render each primitive (smoke), Button disabled/loading, Chip selected state, NavBar still passes navigation tests
- Do NOT restyle individual feature screens in this task

## Files likely touched
- package.json, src/ui/*, src/components/NavBar.tsx, app/_layout.tsx, tests/ui.test.tsx, tests/setup/warm-modules.ts (if new RN modules need warming), jest mocks

## Out of scope
- Restyling screens (tasks 051-055), dark mode, custom fonts
