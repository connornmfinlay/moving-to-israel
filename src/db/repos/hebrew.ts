import { eq } from 'drizzle-orm';
import type { ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import * as schema from '../schema';

const { hebrewLearned } = schema;
export type LearnedPhrase = typeof hebrewLearned.$inferSelect;

// Mutations return the affected row, or undefined when nothing changed.
export function createHebrewLearnedRepository(db: ExpoSQLiteDatabase<typeof schema>) {
  return {
    list(): LearnedPhrase[] {
      return db.select().from(hebrewLearned)
        .orderBy(hebrewLearned.learnedAt, hebrewLearned.phraseId).all();
    },
    /** Marks a phrase learned; re-marking keeps the original learned_at. */
    markLearned(phraseId: string, now: Date = new Date()): LearnedPhrase {
      const inserted = db.insert(hebrewLearned).values({ phraseId, learnedAt: now.toISOString() })
        .onConflictDoNothing().returning().get();
      return inserted
        ?? db.select().from(hebrewLearned).where(eq(hebrewLearned.phraseId, phraseId)).get()!;
    },
    unmark(phraseId: string): LearnedPhrase | undefined {
      return db.delete(hebrewLearned).where(eq(hebrewLearned.phraseId, phraseId)).returning().get();
    },
  };
}
