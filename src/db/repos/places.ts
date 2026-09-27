import { eq } from 'drizzle-orm';
import type { ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import * as schema from '../schema';

export { PLACE_CATEGORIES, type PlaceCategory } from '../placeCategories';

const { places } = schema;
export type Place = typeof places.$inferSelect;
export type NewPlace = Omit<typeof places.$inferInsert, 'id'>;
export type PlaceUpdate = Partial<NewPlace>;

// Mutations return the affected row, or undefined when the id does not exist.
export function createPlaceRepository(db: ExpoSQLiteDatabase<typeof schema>) {
  return {
    create(values: NewPlace): Place {
      return db.insert(places).values(values).returning().get();
    },
    list(): Place[] {
      return db.select().from(places).orderBy(places.id).all();
    },
    update(id: number, values: PlaceUpdate): Place | undefined {
      if (Object.values(values).every((value) => value === undefined)) {
        return db.select().from(places).where(eq(places.id, id)).get();
      }
      return db.update(places).set(values).where(eq(places.id, id)).returning().get();
    },
    delete(id: number): Place | undefined {
      return db.delete(places).where(eq(places.id, id)).returning().get();
    },
  };
}
