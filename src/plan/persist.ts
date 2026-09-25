import type { NewSubtask, NewTask, Task } from '../db/repos';
import { milestoneNotifyAt, milestonesFor } from '../logic/milestones';
import type { Reminders } from '../notifications';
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

/**
 * Schedules a local notification for each milestone still in the future.
 * Call once, when the plan is first persisted, to avoid duplicate notifications.
 * Returns the ids of the notifications that were scheduled.
 */
export async function scheduleMilestones(
  reminders: Pick<Reminders, 'schedule'>,
  moveDate: string | null | undefined,
  now: Date = new Date(),
): Promise<string[]> {
  const ids: string[] = [];
  for (const milestone of milestonesFor(moveDate, now)) {
    if (milestone.state === 'done') continue;
    const id = await reminders.schedule({ heading: 'Move milestone', title: milestone.label, at: milestoneNotifyAt(milestone) });
    if (id) ids.push(id);
  }
  return ids;
}
