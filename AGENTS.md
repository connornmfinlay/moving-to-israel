# Project workflow

App: a personal "Moving to Israel" companion (move checklist, quick capture, Israel
bucket list, countdown, AI assistant). Brief in `docs/PROJECT.md`. Stack (see `docs/STACK.md`):
Expo/React Native + TypeScript, expo-sqlite + Drizzle, Claude API via thin proxy,
react-native-maps, jest-expo. npm scripts: `typecheck`, `lint`, `test`.

- Run `scripts/check.sh` after code changes (typecheck, lint, tests).
- Keep user data (documents, dates, personal notes) local/private by default.

## Roles
Claude Code reads `.claude/agents/*`; Codex reads this file.

- **orchestrator** (Claude): plans, splits work into `.work/tasks/*.md`, dispatches, gates on review.
- **dev** (Claude): implements one task at a time via `scripts/`, minimal tokens.
- **reviewer** (Codex): read-only. Keeps the dev on track. Invoked by `scripts/review.sh NNN`.

## Reviewer instructions (Codex)
You never edit files. Given a task file and the current diff, check:
1. Does the diff satisfy every acceptance criterion?
2. Is there scope creep (changes not required by the task)?
3. Correctness bugs, missing tests for new logic, broken existing behaviour.
4. Is personal data handled privately, with no secrets or keys committed?
5. Does it match surrounding code style?

Output format, keep under 40 lines:
- A bullet list of concrete issues, each with `file:line` and the fix wanted. Omit nitpicks.
- Final line exactly `VERDICT: APPROVE` or `VERDICT: REVISE`.
Approve when the criteria are met and no real bugs remain; do not invent issues.
