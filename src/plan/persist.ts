import {
  createProfileRepository,
  createSubtaskRepository,
  createTaskRepository,
  type Db,
  type NewSubtask,
  type NewTask,
  type Profile,
  type ProfileUpdate,
  type Task,
} from '../db/repos';
import { type Answers, saveAnswers } from '../onboarding/questions';
import { milestoneNotifyAt, milestonesFor } from '../logic/milestones';
import type { Reminders } from '../notifications';
import { type GeneratedTask, generatePlan } from './generate';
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
  return insertPlanTasks(store, generatePlan(profile));
}

/** Inserts generated tasks with their deadlines, links and subtasks. Returns tasks inserted. */
export function insertPlanTasks(store: PlanStore, items: GeneratedTask[]): number {
  for (const item of items) {
    const task = store.tasks.create({
      title: item.title,
      category: item.category,
      deadline: item.deadline,
      links: item.links,
    });
    for (const title of item.subtasks) store.subtasks.create({ taskId: task.id, title });
  }
  return items.length;
}

/** Adds the chosen generated tasks in one transaction; existing tasks are untouched. */
export function addPlanTasks(db: Db, items: GeneratedTask[]): number {
  return db.transaction((tx) =>
    insertPlanTasks({ tasks: createTaskRepository(tx), subtasks: createSubtaskRepository(tx) }, items),
  );
}

/**
 * Saves the onboarding answers and persists the plan in one transaction, so a
 * failure part way through leaves neither a profile nor a partial plan.
 */
export function saveOnboarding(db: Db, answers: Answers): { profile: Profile; inserted: number } {
  return db.transaction((tx) => {
    const profile = saveAnswers(createProfileRepository(tx), answers);
    const inserted = persistPlan({ tasks: createTaskRepository(tx), subtasks: createSubtaskRepository(tx) }, profile);
    return { profile, inserted };
  });
}

/**
 * Schedules a local notification for each milestone still in the future.
 * Use syncMilestones to also cancel previous notifications and store the new ids.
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

type ProfileStore = { update(id: number, values: ProfileUpdate): Profile | undefined };

/**
 * Cancels the profile's stored milestone notifications, schedules fresh ones for
 * `profile.moveDate` and stores the new ids. Returns the updated profile.
 */
export async function syncMilestones(
  repo: ProfileStore,
  reminders: Pick<Reminders, 'schedule' | 'cancel'>,
  profile: Profile,
  now: Date = new Date(),
): Promise<Profile> {
  for (const id of profile.milestoneNotificationIds) await reminders.cancel(id);
  const ids = await scheduleMilestones(reminders, profile.moveDate, now);
  return repo.update(profile.id, { milestoneNotificationIds: ids }) ?? { ...profile, milestoneNotificationIds: ids };
}

export type SettingsValues = Omit<ProfileUpdate, 'milestoneNotificationIds' | 'budgetTarget'>;

/**
 * Saves edited profile answers without touching the plan. When the move date
 * changes, old milestone notifications are cancelled and new ones stored.
 */
export async function saveSettings(
  repo: ProfileStore,
  reminders: Pick<Reminders, 'schedule' | 'cancel'>,
  current: Profile,
  values: SettingsValues,
  now: Date = new Date(),
): Promise<Profile> {
  const updated = repo.update(current.id, values) ?? current;
  if (values.moveDate === undefined || values.moveDate === current.moveDate) return updated;
  return syncMilestones(repo, reminders, updated, now);
}
