import { eq } from 'drizzle-orm';
import type { ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import * as schema from '../schema';

const { journalEntries } = schema;
export type JournalEntry = typeof journalEntries.$inferSelect;
export type NewJournalEntry = Omit<typeof journalEntries.$inferInsert, 'id'>;
export type JournalEntryUpdate = Partial<NewJournalEntry>;

// Mutations return the affected row, or undefined when the id does not exist.
export function createJournalRepository(db: ExpoSQLiteDatabase<typeof schema>) {
  return {
    create(values: NewJournalEntry): JournalEntry {
      return db.insert(journalEntries).values(values).returning().get();
    },
    list(): JournalEntry[] {
      return db.select().from(journalEntries)
        .orderBy(journalEntries.date, journalEntries.id).all();
    },
    update(id: number, values: JournalEntryUpdate): JournalEntry | undefined {
      if (Object.values(values).every((value) => value === undefined)) {
        return db.select().from(journalEntries).where(eq(journalEntries.id, id)).get();
      }
      return db.update(journalEntries).set(values)
        .where(eq(journalEntries.id, id)).returning().get();
    },
    delete(id: number): JournalEntry | undefined {
      return db.delete(journalEntries).where(eq(journalEntries.id, id)).returning().get();
    },
  };
}
