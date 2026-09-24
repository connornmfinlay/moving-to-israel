# Scaffold Expo TS app with typecheck lint test scripts
Status: todo

## Goal
Create the Expo + TypeScript app mirroring ../edc-visualisation config and versions (see docs/STACK.md).

## Acceptance criteria
- npm scripts typecheck (tsc --noEmit), lint (eslint), test (jest-expo) exist
- one trivial passing test
- scripts/check.sh prints CHECK: PASS
- App boots to a placeholder screen with expo-router

## Files likely touched
- package.json, tsconfig.json, eslint.config.js, app/, tests/, app.json, .gitignore

## Out of scope
- Any feature, DB, or styling work
