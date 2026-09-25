import type { NewSubtask, NewTask, Task } from '../db/repos';
import { generatePlan } from './generate';
import type { PlanProfile } from './templates';

export type PlanStore = {
  tasks: { list(): Task[]; create(values: NewTask): Task };
  subtasks: { create(values: NewSubtask): unknown };
};

/**
 * Generates the plan for a profile and saves its tasks and subtasks.
 * Idempotent: does nothing once any task exists, so relaunching or re-finishing
 * onboarding never duplicates or overwrites the user's plan. Returns tasks inserted.
 */
export function persistPlan(store: PlanStore, profile: PlanProfile): number {
  if (store.tasks.list().length > 0) return 0;
  const plan = generatePlan(profile);
  for (const item of plan) {
    const task = store.tasks.create({
      title: item.title,
      category: item.category,
      deadline: item.deadline,
      links: item.links,
    });
    for (const title of item.subtasks) store.subtasks.create({ taskId: task.id, title });
  }
  return plan.length;
}
