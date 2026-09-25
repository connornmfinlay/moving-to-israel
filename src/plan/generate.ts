import { isCalendarDate } from '../logic/dates';
import { TEMPLATES, type Category, type PlanProfile, type Rule, type TaskTemplate } from './templates';

export type GeneratedTask = {
  templateId: string;
  title: string;
  category: Category;
  offsetDays: number;
  /** YYYY-MM-DD, or null when the profile has no valid move date. */
  deadline: string | null;
  subtasks: string[];
  links: string[];
};

function cityOf(profile: PlanProfile): string | null {
  const city = profile.destinationCity?.trim();
  return city ? city : null;
}

export function matches(rule: Rule | undefined, profile: PlanProfile): boolean {
  if (!rule) return true;
  if (rule.makingAliyah !== undefined && profile.makingAliyah !== rule.makingAliyah) return false;
  if (rule.notAliyah && profile.makingAliyah === true) return false;
  if (rule.hasPets !== undefined && profile.hasPets !== rule.hasPets) return false;
  if (rule.shipping !== undefined && profile.shipping !== rule.shipping) return false;
  if (rule.household !== undefined && profile.household !== rule.household) return false;
  if (rule.occupation !== undefined && !(profile.occupation && rule.occupation.includes(profile.occupation))) {
    return false;
  }
  if (rule.hasCity !== undefined && (cityOf(profile) !== null) !== rule.hasCity) return false;
  return true;
}

/** Adds whole days to a YYYY-MM-DD date using UTC arithmetic (no DST drift). */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** Turns profile answers into dated tasks, sorted by offset from the move date. */
export function generatePlan(profile: PlanProfile, templates: TaskTemplate[] = TEMPLATES): GeneratedTask[] {
  const moveDate = isCalendarDate(profile.moveDate) ? profile.moveDate : null;
  const city = cityOf(profile) ?? 'your new city';
  return templates
    .filter((t) => matches(t.when, profile))
    .map((t) => ({
      templateId: t.id,
      title: t.title.replace('{city}', city),
      category: t.category,
      offsetDays: t.offsetDays,
      deadline: moveDate ? addDays(moveDate, t.offsetDays) : null,
      subtasks: [...(t.subtasks ?? [])],
      links: [...(t.links ?? [])],
    }))
    .sort((a, b) => a.offsetDays - b.offsetDays);
}
