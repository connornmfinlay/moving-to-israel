# Places schema and repository
Status: todo

## Goal
Storage for the Israel map (docs/PROJECT.md feature 7): saved places.

## Acceptance criteria
- `places` table: id, name (not null), category (not null; home, work, apartment, friends-family, cafe, restaurant, beach, gym, community, hike, weekend-trip, other), latitude real not null, longitude real not null, notes nullable
- Export the category list as a const (`PLACE_CATEGORIES`) so UI can use it
- Migration generated via `npm run db:generate`, registered in drizzle/migrations.js
- `createPlaceRepository` (create/list/update/delete) in the style of bucketItems; exported from repos/index.ts
- Repo tests; tests/db.test.ts table count updated

## Files likely touched
- src/db/schema.ts, drizzle/*, src/db/repos/places.ts, src/db/repos/index.ts, tests/repos.test.ts, tests/db.test.ts

## Out of scope
- UI, geocoding, photos
