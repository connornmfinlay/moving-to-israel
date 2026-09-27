export const PLACE_CATEGORIES = [
  'home', 'work', 'apartment', 'friends-family', 'cafe', 'restaurant', 'beach', 'gym',
  'community', 'hike', 'weekend-trip', 'other',
] as const;

export type PlaceCategory = (typeof PLACE_CATEGORIES)[number];
