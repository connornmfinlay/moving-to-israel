# Israel map screen
Status: done

## Goal
/map screen showing saved places on a map of Israel, with add/delete.

## Acceptance criteria
- Install react-native-maps with `npx expo install react-native-maps`; add a jest mock (e.g. in a jest setup file or `__mocks__`) so tests render without native code
- app/map.tsx + presentational src/components/PlacesMap.tsx
- Map initially centred on Israel (approx lat 31.5, lng 34.9, deltas covering the country); one marker per place, titled with name and category
- Long-press (or press) on the map fills lat/lng for a new-place form (name, category chips from PLACE_CATEGORIES, notes); coordinates can also be typed; invalid coordinates rejected inline
- A list under the map with a category filter; delete a place from the list
- "Map" entry appended to the More hub list
- Component tests: renders markers for places, add via simulated map press, filter, delete

## Files likely touched
- package.json, app.json (if plugin needed), jest config/setup, app/map.tsx, src/components/PlacesMap.tsx, the More hub list file, tests/map.test.tsx

## Out of scope
- Geocoding/search, photos, directions, sending places anywhere

- NOTE: Android builds need a Google Maps API key (app.json android.config.googleMaps.apiKey) for react-native-maps outside Expo Go; not configured here.
