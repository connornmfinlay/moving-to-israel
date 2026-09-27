# Assistant screen: free-form ask with previewed actions
Status: done

## Goal
Turn the Assistant tab into the moving assistant.

## Acceptance criteria
- Free-form question input plus preset chips (keep existing two, add "What's left before I fly?", "Show me everything involving money", "Move non-essential tasks until after next weekend", "Give me three fun things to plan")
- Renders answer text, then previewed actions: shown tasks (tap opens task), reschedule changes (from -> to, accept/reject each, "Apply" updates deadlines via the tasks repo and reschedules reminders if set), fun ideas (accept adds bucket items), suggestions (existing accept flow)
- Nothing is changed without the user accepting
- Accepts an optional `q` route param that prefills and asks immediately
- Component tests: apply reschedules updates only accepted tasks, fun ideas saved, `q` param auto-asks

## Files likely touched
- app/forgetting.tsx, src/components/Forgetting.tsx (or a new Assistant.tsx), tests/forgetting.test.tsx

## Out of scope
- Chat history persistence, streaming

- NOTE: First forgetting screen test hit the 5s timeout on cold jest cache runs (passes warm); relates to task 049 flake.
