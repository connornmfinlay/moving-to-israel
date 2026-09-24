# Tech stack

Decided 2026-09-24. Solo author, built for themselves first, phone-first, offline-friendly.

| Area | Choice | Rationale |
|---|---|---|
| App framework | Expo (React Native) + TypeScript, expo-router | Reuses the sibling edc-visualisation setup (Expo, TS, jest-expo, eslint-config-expo); one codebase for iOS/Android; camera, image picker and notifications built in. |
| Local data | expo-sqlite + Drizzle ORM (typed schema, SQL migrations); photos stored as files in the app document dir, paths in DB | Relational fit (tasks, milestones, places, notes); works offline; data stays on device by default; typed queries. |
| Notifications | expo-notifications, local scheduled only | Milestone/task reminders need no server and no personal data leaves the phone. |
| Photos | expo-image-picker + expo-file-system | Same picker as sibling project; copy into app storage so photos survive library changes. |
| Countdown/progress UI | react-native-svg (progress rings) + plain RN | Small dependency, covers rings and the big countdown. |
| AI | Claude API called via a thin proxy (single Cloudflare Worker or small Node endpoint) holding the API key; app sends a compact JSON snapshot of tasks/timeline plus the user question; tool-use returns structured task suggestions the app previews before saving | Keeps keys off-device; assistant reads the user's own data; only the minimal snapshot is sent, on explicit user action. Proxy is protected by a per-install shared token and rate limit. |
| Map | react-native-maps (Apple Maps on iOS, Google on Android) with saved-place markers stored in SQLite; no offline tiles in MVP | Native, free for basic use, works in Expo dev builds; offline tiles deferred. |
| Testing | jest-expo + @testing-library/react-native; pure-logic (dates, progress, DB queries against in-memory SQLite) tested first | Matches sibling scripts: `typecheck` (tsc --noEmit), `lint` (eslint), `test` (jest). `scripts/check.sh` already runs these. |

## Main risks
- react-native-maps and expo-sqlite may need a dev build rather than Expo Go; accept a dev client.
- Sending task data to Claude is a privacy trade-off; mitigate with explicit trigger, minimal snapshot, no documents/photos sent.
- Proxy is a second deployable to maintain; keep it under ~100 lines and out of the app bundle.
- No sync/backup in MVP: losing the phone loses data. Add export-to-JSON early.
- Expo/RN version churn; pin versions to those used in edc-visualisation.
