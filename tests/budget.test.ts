/** @jest-environment node */
import { budgetTotals, targetStatus, totalsByCategory, type BudgetItem } from '../src/logic/budget';

const item = (category: string, estimate: number, spent: number): BudgetItem => ({ category, estimate, spent });

describe('budgetTotals', () => {
  it('is all zero for an empty list', () => {
    expect(budgetTotals([])).toEqual({ estimated: 0, spent: 0, remaining: 0 });
  });

  it('sums estimate, spent and remaining', () => {
    expect(budgetTotals([item('rent', 1000, 400), item('flights', 600, 0)])).toEqual({
      estimated: 1600,
      spent: 400,
      remaining: 1200,
    });
  });

  it('counts an overspent item as 0 remaining without offsetting others', () => {
    expect(budgetTotals([item('rent', 500, 800), item('flights', 600, 100)])).toEqual({
      estimated: 1100,
      spent: 900,
      remaining: 500,
    });
  });
});

describe('totalsByCategory', () => {
  it('is empty for an empty list', () => {
    expect(totalsByCategory([])).toEqual([]);
  });

  it('groups only present categories in stable category order', () => {
    const result = totalsByCategory([
      item('other', 50, 0),
      item('flights', 600, 300),
      item('rent', 1000, 200),
      item('flights', 300, 400),
    ]);
    expect(result).toEqual([
      { category: 'flights', estimated: 900, spent: 700, remaining: 300 },
      { category: 'rent', estimated: 1000, spent: 200, remaining: 800 },
      { category: 'other', estimated: 50, spent: 0, remaining: 50 },
    ]);
  });
});

describe('targetStatus', () => {
  const totals = { estimated: 1000, spent: 300, remaining: 800 };

  it('is null when there is no target', () => {
    expect(targetStatus(null, totals)).toBeNull();
  });

  it('reports headroom under the target', () => {
    expect(targetStatus(1500, totals)).toEqual({ headroom: 400, over: false });
  });

  it('flags over-target with negative headroom', () => {
    expect(targetStatus(1000, totals)).toEqual({ headroom: -100, over: true });
  });

  it('is not over when exactly on target', () => {
    expect(targetStatus(1100, totals)).toEqual({ headroom: 0, over: false });
  });
});
