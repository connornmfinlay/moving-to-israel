# Assistant client and snapshot refs
Status: todo

## Goal
App side of task 043's response format.

## Acceptance criteria
- buildSnapshot adds `ref` to each open/done task and `today`; returns (or exposes) a ref -> task id map kept on device only
- AiClient.ask returns { answer, suggestions, shown: number[] (task ids), reschedules: {taskId, title, from, to}[], fun: {title, category}[] }; unknown refs, invalid dates and unknown categories are dropped
- Snapshot still excludes notes, links, reminders, names and DB ids (update the allow-list comment)
- Existing Forgetting screen keeps working unchanged
- Tests for mapping and validation in tests/snapshot.test.ts and client tests

## Files likely touched
- src/ai/snapshot.ts, src/ai/client.ts, app/forgetting.tsx, tests/snapshot.test.ts, tests/forgetting.test.tsx

## Out of scope
- New UI
