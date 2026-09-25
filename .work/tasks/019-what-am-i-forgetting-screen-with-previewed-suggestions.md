# What am I forgetting screen with previewed suggestions
Status: done

## Goal
AI screen calling proxy and previewing suggestions before saving.

## Acceptance criteria
- Explicit user action triggers request; preset prompts (6 weeks out, this weekend)
- Suggestions listed with accept/reject; only accepted saved as tasks
- Errors and offline handled
- Test with mocked client

## Files likely touched
- app/forgetting.tsx, src/ai/client.ts, tests/forgetting.test.tsx

## Out of scope
- Assistant elsewhere in app
- Document attachments or vault (never built)

- NOTE: No nav entry to /forgetting yet (Dashboard link out of listed files). Proxy URL/token read from EXPO_PUBLIC_AI_PROXY_URL / EXPO_PUBLIC_AI_INSTALL_TOKEN; not documented in README yet.
