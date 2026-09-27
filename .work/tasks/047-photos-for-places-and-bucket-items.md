# Photos for places and bucket-list items
Status: done

## Goal
Visual feel: "saved photos of places".

## Acceptance criteria
- Install expo-image-picker via `npx expo install`; jest mock
- Nullable `photo_uri` on places and bucket_items (migration); photos copied into the app document directory (expo-file-system) so they persist; never uploaded or sent to the AI
- Add/replace/remove a photo on a bucket item and a place; thumbnails in lists
- Tests with mocked picker: attach, remove, snapshot never contains photo uri

## Files likely touched
- package.json, app.json (permissions strings), src/db/schema.ts, drizzle/*, src/components/LifeList.tsx, src/components/PlacesMap.tsx, app/life.tsx, app/map.tsx, a small src/photos.ts helper, tests

## Out of scope
- Cloud backup, documents (document vault is out of scope forever)
