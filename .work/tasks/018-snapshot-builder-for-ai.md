# Snapshot builder for AI
Status: done

## Goal
Build minimal JSON snapshot of user data.

## Acceptance criteria
- Includes move date, circumstances, open/done task titles+categories+deadlines
- Excludes notes, links, photos
- Unit test on the payload shape

## Files likely touched
- src/ai/snapshot.ts, tests/snapshot.test.ts

## Out of scope
- Network calls
- Document attachments or vault (never built)
