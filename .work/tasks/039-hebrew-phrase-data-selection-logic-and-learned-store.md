# Hebrew phrase data, selection logic and learned store
Status: done

## Goal
Hebrew mini-learning (feature 9): phrases tied to the current phase of the move.

## Acceptance criteria
- src/hebrew/phrases.ts: topics apartment-hunting, banking, bureaucracy, shopping, transport, health, conversation; each ~8-12 phrases { id (stable string), hebrew (Hebrew script), transliteration, english }. Use common, correct everyday Hebrew; keep phrases short
- `currentTopics(moveDate, openTaskCategories, now)`: before the move favour topics matching open task categories (housing -> apartment-hunting, money -> banking, immigration -> bureaucracy); after arrival shift to shopping, transport, health, conversation; always returns at least one topic
- `phraseOfTheDay(topics, now)`: deterministic per local calendar day
- `hebrew_learned` table (phrase_id text primary key, learned_at text) + migration + repository (list, markLearned, unmark)
- Tests for selection logic (before/after move, determinism) and repo

## Files likely touched
- src/hebrew/phrases.ts, src/logic/hebrew.ts, src/db/schema.ts, drizzle/*, src/db/repos/hebrew.ts, src/db/repos/index.ts, tests/hebrew.test.ts, tests/db.test.ts

## Out of scope
- UI, audio, spaced repetition
