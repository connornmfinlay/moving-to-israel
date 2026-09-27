import { type GeneratedTask, generatePlan } from './generate';
import type { PlanProfile } from './templates';

const key = (title: string) => title.trim().toLowerCase();

/**
 * Returns the tasks the profile's plan would generate that are not already in
 * the task list. Titles are compared after {city} substitution, ignoring case
 * and surrounding whitespace.
 */
export function newPlanTasks(profile: PlanProfile, existing: { title: string }[]): GeneratedTask[] {
  const seen = new Set(existing.map((t) => key(t.title)));
  return generatePlan(profile).filter((t) => !seen.has(key(t.title)));
}
