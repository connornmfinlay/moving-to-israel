# Document AI proxy env vars and setup
Status: done

## Goal
The app reads EXPO_PUBLIC_AI_PROXY_URL and EXPO_PUBLIC_AI_INSTALL_TOKEN but nothing documents them.

## Acceptance criteria
- README (or docs/STACK.md) section: how to deploy proxy, set INSTALL_TOKENS/ANTHROPIC_API_KEY secrets, set app env vars in .env.local (gitignored)
- States that EXPO_PUBLIC_ values ship in the app bundle, so the install token is a speed bump (rate-limit key), not a secret
- .env.example with placeholder values, no real secrets

## Files likely touched
- README.md or docs/STACK.md, .env.example

## Out of scope
- Code changes
