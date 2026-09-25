# AI proxy endpoint
Status: done

## Goal
Thin proxy (Cloudflare Worker) holding the Claude API key.

## Acceptance criteria
- Accepts snapshot + question, requires per-install token, rate limited
- Uses tool-use to return structured task suggestions
- Under ~100 lines, kept outside app bundle
- Handler unit test with mocked fetch

## Files likely touched
- proxy/worker.ts, proxy/README.md, proxy/test/worker.test.ts

## Out of scope
- App client
- Document attachments or vault (never built)

- NOTE: Orchestrator: load the claude-api skill first for current model id and tool-use request/response shape. No real API key anywhere in repo; read it from a Worker secret/env.

- NOTE: Reviewer (optional): tests for 413 and bad_json paths; guard msg.content ?? [] at worker.ts:94
