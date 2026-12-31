# Moving to Israel

[![CI](https://github.com/connornmfinlay/moving-to-israel/actions/workflows/ci.yml/badge.svg)](https://github.com/connornmfinlay/moving-to-israel/actions/workflows/ci.yml) · [See it on my portfolio](https://connornmfinlay.github.io/projects/#moving-to-israel)

See `docs/PROJECT.md`. Agent workflow: `AGENTS.md`. Start with `claude --agent orchestrator`.

## AI assistant setup

The assistant talks to Claude through the proxy in `proxy/` (a Cloudflare Worker). The Anthropic API
key lives only in the Worker; it is never in the app or this repo. Details: `proxy/README.md`.

1. Deploy the proxy (needs a Cloudflare account and `npx wrangler login`):

   ```sh
   npx wrangler deploy proxy/worker.ts --name moving-to-israel-ai --compatibility-date 2026-01-01
   ```

   Note the `https://...workers.dev` URL it prints.

2. Set the Worker secrets:

   ```sh
   npx wrangler secret put ANTHROPIC_API_KEY --name moving-to-israel-ai
   npx wrangler secret put INSTALL_TOKENS --name moving-to-israel-ai   # comma-separated
   ```

   Make one random token per install, e.g. `openssl rand -hex 24`.

3. Configure the app: `cp .env.example .env.local` (`.env*.local` is gitignored) and set
   `EXPO_PUBLIC_AI_PROXY_URL` to the Worker URL and `EXPO_PUBLIC_AI_INSTALL_TOKEN` to one of the
   tokens from step 2. Restart `npx expo start` after changing it.

**The install token is not a secret.** Expo inlines every `EXPO_PUBLIC_` variable into the app
bundle, so anyone with the app can extract it. It is a speed bump: it keeps casual traffic off the
proxy and serves as the per-install rate-limit key. The real secret, `ANTHROPIC_API_KEY`, stays in
the Worker. To cut off a leaked token, remove it from `INSTALL_TOKENS` and re-run step 2.

## Related projects

- [daily-keruv](https://github.com/connornmfinlay/daily-keruv): daily habit app
- [war-tracker](https://github.com/connornmfinlay/war-tracker): real-time event feed
- [Portfolio](https://connornmfinlay.github.io/) and [CV](https://connornmfinlay.github.io/cv/)
