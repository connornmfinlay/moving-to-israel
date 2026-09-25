# AI proxy (Cloudflare Worker)

A thin endpoint that keeps the Claude API key away from the app. It is not imported by the app, so
Metro never bundles it.

## Request

`POST /` with `Authorization: Bearer <install token>` and a JSON body:

```json
{ "snapshot": { "tasks": [], "milestones": [], "moveDate": "2027-03-01" }, "question": "What am I forgetting?" }
```

Response: `{ "answer": string, "suggestions": [{ "title", "category", "deadline", "notes" }] }`.
The model has to return suggestions through the `suggest_tasks` tool (strict schema). The app shows
them as a preview before anything is saved.

Errors: `401` bad token, `429` rate limited, `400` bad body, `413` body over 32 KB, `422` refused,
`502` upstream failure.

## Secrets and config

No keys live in this repo. Set them as Worker secrets:

```sh
wrangler secret put ANTHROPIC_API_KEY
wrangler secret put INSTALL_TOKENS   # comma-separated, one random token per install
```

Rate limiting: if you bind a Cloudflare rate limiter as `LIMITER`, the Worker uses it, keyed per token.
Without one, it falls back to an in-memory limit of 10 requests per minute per token. That limit is
per isolate, so it is best-effort only.

Model: `claude-opus-5`, with server-side refusal fallbacks turned on (`fallbacks: "default"`).

## Privacy

The app sends only the minimal task/timeline snapshot, and only when the user asks. The proxy does
not log or store request bodies.

## Test

`npm test -- proxy/` (handler test with a mocked `fetch`).
