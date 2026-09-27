import { eq, sql } from 'drizzle-orm';
import type { Db } from './db';
import * as schema from '../schema';

const { subtasks } = schema;
export type Subtask = typeof subtasks.$inferSelect;
export type NewSubtask = Omit<typeof subtasks.$inferInsert, 'id'>;
export type SubtaskUpdate = Partial<NewSubtask>;

// Mutations return the affected row, or undefined when the id does not exist.
export function createSubtaskRepository(db: Db) {
  return {
    create(values: NewSubtask): Subtask {
      return db.insert(subtasks).values(values).returning().get();
    },
    list(): Subtask[] {
      return db.select().from(subtasks).orderBy(subtasks.id).all();
    },
    update(id: number, values: SubtaskUpdate): Subtask | undefined {
      if (Object.values(values).every((value) => value === undefined)) {
        return db.select().from(subtasks).where(eq(subtasks.id, id)).get();
      }
      return db.update(subtasks).set(values).where(eq(subtasks.id, id)).returning().get();
    },
    delete(id: number): Subtask | undefined {
      return db.delete(subtasks).where(eq(subtasks.id, id)).returning().get();
    },
    toggleDone(id: number): Subtask | undefined {
      return db.update(subtasks).set({ done: sql`not ${subtasks.done}` })
        .where(eq(subtasks.id, id)).returning().get();
    },
    listByTaskId(taskId: number) {
      return db.select().from(subtasks).where(eq(subtasks.taskId, taskId))
        .orderBy(subtasks.id).all();
    },
  };
}
