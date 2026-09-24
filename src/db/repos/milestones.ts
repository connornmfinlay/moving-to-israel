import { eq } from 'drizzle-orm';
import type { ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import * as schema from '../schema';

const { milestones } = schema;
export type Milestone = typeof milestones.$inferSelect;
export type NewMilestone = Omit<typeof milestones.$inferInsert, 'id'>;
export type MilestoneUpdate = Partial<NewMilestone>;

// Mutations return the affected row, or undefined when the id does not exist.
export function createMilestoneRepository(db: ExpoSQLiteDatabase<typeof schema>) {
  return {
    create(values: NewMilestone): Milestone {
      return db.insert(milestones).values(values).returning().get();
    },
    list(): Milestone[] {
      return db.select().from(milestones).orderBy(milestones.id).all();
    },
    update(id: number, values: MilestoneUpdate): Milestone | undefined {
      if (Object.values(values).every((value) => value === undefined)) {
        return db.select().from(milestones).where(eq(milestones.id, id)).get();
      }
      return db.update(milestones).set(values).where(eq(milestones.id, id)).returning().get();
    },
    delete(id: number): Milestone | undefined {
      return db.delete(milestones).where(eq(milestones.id, id)).returning().get();
    },
  };
}
