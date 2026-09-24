import { eq, sql } from 'drizzle-orm';
import type { ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import * as schema from '../schema';

const { tasks } = schema;
export type Task = typeof tasks.$inferSelect;
export type NewTask = Omit<typeof tasks.$inferInsert, 'id'>;
export type TaskUpdate = Partial<NewTask>;

// Mutations return the affected row, or undefined when the id does not exist.
export function createTaskRepository(db: ExpoSQLiteDatabase<typeof schema>) {
  return {
    create(values: NewTask): Task {
      return db.insert(tasks).values(values).returning().get();
    },
    list(): Task[] {
      return db.select().from(tasks).orderBy(tasks.id).all();
    },
    update(id: number, values: TaskUpdate): Task | undefined {
      if (Object.values(values).every((value) => value === undefined)) {
        return db.select().from(tasks).where(eq(tasks.id, id)).get();
      }
      return db.update(tasks).set(values).where(eq(tasks.id, id)).returning().get();
    },
    delete(id: number): Task | undefined {
      return db.delete(tasks).where(eq(tasks.id, id)).returning().get();
    },
    toggleDone(id: number) {
      return db.update(tasks).set({ done: sql`not ${tasks.done}` })
        .where(eq(tasks.id, id)).returning().get();
    },
  };
}
