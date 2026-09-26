// Pure budget math. Amounts are whole currency units.

/** Display order for budget categories; mirrors the budget_items category union. */
export const BUDGET_CATEGORIES = [
  'flights', 'deposits', 'rent', 'shipping', 'temporary-accommodation', 'furniture',
  'living-costs', 'other',
] as const;

export type BudgetItem = { category: string; estimate: number; spent: number };
export type BudgetTotals = { estimated: number; spent: number; remaining: number };
export type CategoryTotals = BudgetTotals & { category: string };
export type TargetStatus = { headroom: number; over: boolean };

/** Sums estimates and spend; remaining never goes negative per item, so overspend doesn't offset other items. */
export function budgetTotals(items: readonly BudgetItem[]): BudgetTotals {
  let estimated = 0;
  let spent = 0;
  let remaining = 0;
  for (const item of items) {
    estimated += item.estimate;
    spent += item.spent;
    remaining += Math.max(item.estimate - item.spent, 0);
  }
  return { estimated, spent, remaining };
}

/** Totals per category that has items, in BUDGET_CATEGORIES order; unknown categories follow in first-seen order. */
export function totalsByCategory(items: readonly BudgetItem[]): CategoryTotals[] {
  const groups = new Map<string, BudgetItem[]>();
  for (const item of items) {
    const list = groups.get(item.category);
    if (list) list.push(item);
    else groups.set(item.category, [item]);
  }
  const known = BUDGET_CATEGORIES.filter((c) => groups.has(c));
  const unknown = [...groups.keys()].filter((c) => !(BUDGET_CATEGORIES as readonly string[]).includes(c));
  return [...known, ...unknown].map((category) => ({ category, ...budgetTotals(groups.get(category)!) }));
}

/** How far the projected total (spent + remaining) is under the target; null when no target is set. */
export function targetStatus(target: number | null, totals: BudgetTotals): TargetStatus | null {
  if (target === null) return null;
  const headroom = target - (totals.spent + totals.remaining);
  return { headroom, over: headroom < 0 };
}
