import { eq } from 'drizzle-orm';
import type { ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import * as schema from '../schema';

const { profile } = schema;
export type Profile = typeof profile.$inferSelect;
export type NewProfile = Omit<typeof profile.$inferInsert, 'id'>;
export type ProfileUpdate = Partial<NewProfile>;

// Mutations return the affected row, or undefined when the id does not exist.
export function createProfileRepository(db: ExpoSQLiteDatabase<typeof schema>) {
  return {
    create(values: NewProfile): Profile {
      return db.insert(profile).values(values).returning().get();
    },
    list(): Profile[] {
      return db.select().from(profile).orderBy(profile.id).all();
    },
    update(id: number, values: ProfileUpdate): Profile | undefined {
      if (Object.values(values).every((value) => value === undefined)) {
        return db.select().from(profile).where(eq(profile.id, id)).get();
      }
      return db.update(profile).set(values).where(eq(profile.id, id)).returning().get();
    },
    delete(id: number): Profile | undefined {
      return db.delete(profile).where(eq(profile.id, id)).returning().get();
    },
  };
}
