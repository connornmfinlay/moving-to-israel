# Cleanup: proxy worker guards and tests
Status: done

## Goal
Close the task 017 review note on the AI proxy.

## Acceptance criteria
- Guard against a missing `content` array in the Anthropic response (`msg.content ?? []` or equivalent) in proxy/worker.ts
- Tests for the 413 (body too large) and bad_json paths, plus the missing-content guard
- No real keys in tests

## Files likely touched
- proxy/worker.ts (or proxy/src/*), the existing proxy test file

## Out of scope
- New proxy endpoints
