import { eq, sql } from 'drizzle-orm';
import type { ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import * as schema from '../schema';

const { bucketItems } = schema;
export type BucketItem = typeof bucketItems.$inferSelect;
export type NewBucketItem = Omit<typeof bucketItems.$inferInsert, 'id'>;
export type BucketItemUpdate = Partial<NewBucketItem>;

// Mutations return the affected row, or undefined when the id does not exist.
export function createBucketItemRepository(db: ExpoSQLiteDatabase<typeof schema>) {
  return {
    create(values: NewBucketItem): BucketItem {
      return db.insert(bucketItems).values(values).returning().get();
    },
    list(): BucketItem[] {
      return db.select().from(bucketItems).orderBy(bucketItems.id).all();
    },
    update(id: number, values: BucketItemUpdate): BucketItem | undefined {
      if (Object.values(values).every((value) => value === undefined)) {
        return db.select().from(bucketItems).where(eq(bucketItems.id, id)).get();
      }
      return db.update(bucketItems).set(values).where(eq(bucketItems.id, id)).returning().get();
    },
    delete(id: number): BucketItem | undefined {
      return db.delete(bucketItems).where(eq(bucketItems.id, id)).returning().get();
    },
    toggleDone(id: number): BucketItem | undefined {
      return db.update(bucketItems).set({ done: sql`not ${bucketItems.done}` })
        .where(eq(bucketItems.id, id)).returning().get();
    },
  };
}
