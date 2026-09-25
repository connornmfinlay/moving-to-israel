/** @jest-environment node */
import { drizzle } from 'drizzle-orm/expo-sqlite';
import type { SQLiteDatabase } from 'expo-sqlite';
import migrations from '../drizzle/migrations';
import * as schema from '../src/db/schema';
import { createSubtaskRepository, createTaskRepository } from '../src/db/repos';
import { generatePlan } from '../src/plan/generate';
import { persistPlan } from '../src/plan/persist';
import type { PlanProfile } from '../src/plan/templates';

const { DatabaseSync } = process.getBuiltinModule('node:sqlite') as typeof import('node:sqlite');

describe('persistPlan with real in-memory SQLite', () => {
  let sqlite: InstanceType<typeof DatabaseSync>;
  let store: { tasks: ReturnType<typeof createTaskRepository>; subtasks: ReturnType<typeof createSubtaskRepository> };

  beforeEach(() => {
    sqlite = new DatabaseSync(':memory:');
    sqlite.exec('PRAGMA foreign_keys = ON');
    for (const entry of migrations.journal.entries) {
      const key = `m${String(entry.idx).padStart(4, '0')}`;
      sqlite.exec(migrations.migrations[key as keyof typeof migrations.migrations]);
    }
    const client = {
      prepareSync(query: string) {
        const statement = sqlite.prepare(query);
        statement.setReturnArrays(true);
        return {
          executeForRawResultSync(params: import('node:sqlite').SQLInputValue[]) {
            const rows = statement.all(...params);
            return { getAllSync: () => rows };
          },
        };
      },
    } as unknown as SQLiteDatabase;
    const db = drizzle(client, { schema });
    store = { tasks: createTaskRepository(db), subtasks: createSubtaskRepository(db) };
  });
  afterEach(() => sqlite.close());

  const profile: PlanProfile = {
    moveDate: '2026-12-01', destinationCity: 'Haifa', makingAliyah: true,
    hasPets: true, shipping: true, household: 'family', occupation: 'work',
  };

  it('inserts every generated task and subtask with computed deadlines', () => {
    const plan = generatePlan(profile);
    expect(persistPlan(store, profile)).toBe(plan.length);
    const saved = store.tasks.list();
    expect(saved.map(({ title, category, deadline, links, done }) => ({ title, category, deadline, links, done })))
      .toEqual(plan.map(({ title, category, deadline, links }) => ({ title, category, deadline, links, done: false })));
    expect(saved.every((t) => /^\d{4}-\d{2}-\d{2}$/.test(t.deadline ?? ''))).toBe(true);
    saved.forEach((task, i) => {
      expect(store.subtasks.listByTaskId(task.id).map((s) => s.title)).toEqual(plan[i].subtasks);
    });
    expect(store.subtasks.list().length).toBe(plan.reduce((n, t) => n + t.subtasks.length, 0));
    expect(store.subtasks.list().length).toBeGreaterThan(0);
  });

  it('stores null deadlines when there is no move date', () => {
    persistPlan(store, { ...profile, moveDate: null });
    expect(store.tasks.list().every((t) => t.deadline === null)).toBe(true);
  });

  it('is idempotent: a second run inserts nothing', () => {
    persistPlan(store, profile);
    const tasks = store.tasks.list();
    const subtasks = store.subtasks.list();
    expect(persistPlan(store, { ...profile, moveDate: '2027-03-01' })).toBe(0);
    expect(store.tasks.list()).toEqual(tasks);
    expect(store.subtasks.list()).toEqual(subtasks);
  });
});
