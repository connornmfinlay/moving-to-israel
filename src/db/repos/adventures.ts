import { count, eq } from 'drizzle-orm';
import type { ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import * as schema from '../schema';
import { ADVENTURE_SEEDS } from '../../settling/adventures';

const { adventures } = schema;
export type Adventure = typeof adventures.$inferSelect;

// Mutations return the affected row, or undefined when the id does not exist.
export function createAdventureRepository(db: ExpoSQLiteDatabase<typeof schema>) {
  return {
    list(): Adventure[] {
      return db.select().from(adventures).orderBy(adventures.id).all();
    },
    /** Inserts the seed challenges only when the table is empty; returns rows inserted. */
    seedIfEmpty(titles: readonly string[] = ADVENTURE_SEEDS): number {
      const existing = db.select({ n: count() }).from(adventures).get()?.n ?? 0;
      if (existing > 0 || titles.length === 0) return 0;
      return db.insert(adventures).values(titles.map((title) => ({ title }))).returning().all()
        .length;
    },
    /** Flips done, setting done_at when completed and clearing it when undone. */
    toggleDone(id: number, now: Date = new Date()): Adventure | undefined {
      const current = db.select().from(adventures).where(eq(adventures.id, id)).get();
      if (!current) return undefined;
      const done = !current.done;
      return db.update(adventures).set({ done, doneAt: done ? now.toISOString() : null })
        .where(eq(adventures.id, id)).returning().get();
    },
  };
}
