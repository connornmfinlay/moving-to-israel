import { eq } from 'drizzle-orm';
import type { ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import * as schema from '../schema';

const { budgetItems } = schema;
export type BudgetItem = typeof budgetItems.$inferSelect;
export type NewBudgetItem = Omit<typeof budgetItems.$inferInsert, 'id'>;
export type BudgetItemUpdate = Partial<NewBudgetItem>;

// Mutations return the affected row, or undefined when the id does not exist.
export function createBudgetItemRepository(db: ExpoSQLiteDatabase<typeof schema>) {
  return {
    create(values: NewBudgetItem): BudgetItem {
      return db.insert(budgetItems).values(values).returning().get();
    },
    list(): BudgetItem[] {
      return db.select().from(budgetItems).orderBy(budgetItems.id).all();
    },
    update(id: number, values: BudgetItemUpdate): BudgetItem | undefined {
      if (Object.values(values).every((value) => value === undefined)) {
        return db.select().from(budgetItems).where(eq(budgetItems.id, id)).get();
      }
      return db.update(budgetItems).set(values).where(eq(budgetItems.id, id)).returning().get();
    },
    delete(id: number): BudgetItem | undefined {
      return db.delete(budgetItems).where(eq(budgetItems.id, id)).returning().get();
    },
  };
}
