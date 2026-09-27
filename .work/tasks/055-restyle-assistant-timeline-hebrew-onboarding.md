# Restyle Assistant, Timeline, Hebrew and Onboarding
Status: done

## Goal
Apply the design system from task 050 to the remaining screens.

## Acceptance criteria
- Assistant: question TextField with send Button, preset Chips (horizontally scrollable), loading state, answer in a Card, action previews (shown tasks, reschedules from -> to, fun ideas, suggestions) as Cards with clear Accept/Reject controls and an Apply button
- Timeline: vertical line with phase nodes (filled/current/hollow), "You are here" Badge, phase Cards with date range and counts, task rows
- Hebrew: topic Chips with "Now" Badge, phrase Cards (Hebrew large RTL, transliteration, English), learned state with Checkbox/tint, learned count header
- Onboarding: one question per screen feel with progress indicator, large title, option Chips/Buttons, primary Continue and ghost Skip
- Use only src/ui primitives and theme tokens (no hard-coded hex colours or ad-hoc font sizes in these files)
- No behaviour changes: same data, actions, accessibility labels and roles; all existing tests pass (adjust a test only if it asserted on removed styling/text, and say why)
- Consistent spacing, clear visual hierarchy, icons where they aid scanning, polished empty states

## Files likely touched
- src/components/Forgetting.tsx, src/components/Timeline.tsx, src/components/Hebrew.tsx, app/onboarding.tsx (and its component if any), app/forgetting.tsx, app/timeline.tsx, app/hebrew.tsx

## Out of scope
- Behaviour changes, new features, dark mode
- Changing test assertions other than where visible text/structure legitimately changed

