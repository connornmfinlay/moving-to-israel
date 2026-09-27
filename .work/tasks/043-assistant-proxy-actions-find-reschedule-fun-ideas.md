# Assistant proxy: actions for find, reschedule and fun ideas
Status: done

## Goal
Moving assistant (feature 11) needs more than suggestions: "Show me everything involving money", "Move non-essential tasks until after next weekend", "Give me three fun things to plan".

## Acceptance criteria
- Load the claude-api skill first; confirm the model id and tool definitions follow current guidance (update MODEL if outdated)
- proxy/worker.ts adds tools alongside suggest_tasks: `show_tasks` ({ refs: string[] }), `reschedule_tasks` ({ changes: [{ ref, deadline YYYY-MM-DD }] }), `suggest_fun` ({ ideas: [{ title, category }] } bucket-list categories)
- Snapshot tasks carry a per-request `ref` (e.g. "t1", "t2"), never DB ids; system prompt tells the model to use refs, include today's date, and only call tools that fit the question
- Response: { answer, suggestions, shown: string[], reschedules: {ref, deadline}[], fun: {title, category}[] }, each defaulting to []
- Proxy tests for each tool path using a mocked fetch; existing tests pass

## Files likely touched
- proxy/worker.ts, proxy/test/*

## Out of scope
- App client/UI changes

- NOTE: Proxy drops show/reschedule refs not present in snapshot.tasks[].ref, so the app (task 044) must send refs or those lists will be empty. Today's date is UTC-based; the client could send a local date if that matters.
