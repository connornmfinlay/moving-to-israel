import { and, eq, gte, lte, sql } from 'drizzle-orm';
import { addDays, INTERVALS, LEARNED_BOX, type SrsState } from '../../logic/srs';
import * as schema from '../schema';
import type { Db } from './db';

const { hebrewProgress, hebrewActivity, hebrewLearned } = schema;
export type HebrewProgress = typeof hebrewProgress.$inferSelect;
export type HebrewActivity = typeof hebrewActivity.$inferSelect;
export type ActivityDelta = Partial<Omit<HebrewActivity, 'date'>>;

const COUNTERS = ['reviews', 'correct', 'typingChars', 'typingMs', 'typingErrors'] as const;

export function createHebrewProgressRepository(db: Db) {
  return {
    get(itemId: string): HebrewProgress | undefined {
      return db.select().from(hebrewProgress).where(eq(hebrewProgress.itemId, itemId)).get();
    },
    list(): HebrewProgress[] {
      return db.select().from(hebrewProgress).orderBy(hebrewProgress.itemId).all();
    },
    upsert(itemId: string, state: SrsState): HebrewProgress {
      return db.insert(hebrewProgress).values({ itemId, ...state })
        .onConflictDoUpdate({ target: hebrewProgress.itemId, set: state }).returning().get();
    },
    /**
     * Carries phrases marked learned in the legacy `hebrew_learned` table over as learned progress
     * (box 3). Idempotent: items that already have progress are left untouched. Returns rows added.
     */
    seedFromLearned(today: string): number {
      const learned = db.select().from(hebrewLearned).all();
      if (learned.length === 0) return 0;
      const dueDate = addDays(today, INTERVALS[LEARNED_BOX]);
      return db.insert(hebrewProgress)
        .values(learned.map((row) => ({
          itemId: row.phraseId, box: LEARNED_BOX, dueDate, lastReviewedAt: row.learnedAt.slice(0, 10),
        })))
        .onConflictDoNothing().returning().all().length;
    },
    /** Adds the delta to the day's counters, creating the day if needed. */
    recordActivity(date: string, delta: ActivityDelta): HebrewActivity {
      const set = Object.fromEntries(COUNTERS.map((key) =>
        [key, sql`${hebrewActivity[key]} + ${delta[key] ?? 0}`]));
      return db.insert(hebrewActivity).values({ date, ...delta })
        .onConflictDoUpdate({ target: hebrewActivity.date, set }).returning().get();
    },
    /** Activity days in [from, to] inclusive, oldest first; open-ended when a bound is omitted. */
    listActivity(range: { from?: string; to?: string } = {}): HebrewActivity[] {
      return db.select().from(hebrewActivity)
        .where(and(
          range.from ? gte(hebrewActivity.date, range.from) : undefined,
          range.to ? lte(hebrewActivity.date, range.to) : undefined,
        ))
        .orderBy(hebrewActivity.date).all();
    },
  };
}
