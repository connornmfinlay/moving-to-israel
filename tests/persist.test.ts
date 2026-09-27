/** @jest-environment node */
import { drizzle } from 'drizzle-orm/expo-sqlite';
import type { SQLiteDatabase } from 'expo-sqlite';
import migrations from '../drizzle/migrations';
import * as schema from '../src/db/schema';
import { createProfileRepository, createSubtaskRepository, createTaskRepository, type Db } from '../src/db/repos';
import { generatePlan } from '../src/plan/generate';
import type { Answers } from '../src/onboarding/questions';
import { addPlanTasks, persistPlan, saveOnboarding } from '../src/plan/persist';
import type { PlanProfile } from '../src/plan/templates';

const { DatabaseSync } = process.getBuiltinModule('node:sqlite') as typeof import('node:sqlite');

describe('persistPlan with real in-memory SQLite', () => {
  let sqlite: InstanceType<typeof DatabaseSync>;
  let db: Db;
  let failOn: RegExp | null;
  let store: { tasks: ReturnType<typeof createTaskRepository>; subtasks: ReturnType<typeof createSubtaskRepository> };

  beforeEach(() => {
    sqlite = new DatabaseSync(':memory:');
    sqlite.exec('PRAGMA foreign_keys = ON');
    for (const entry of migrations.journal.entries) {
      const key = `m${String(entry.idx).padStart(4, '0')}`;
      sqlite.exec(migrations.migrations[key as keyof typeof migrations.migrations]);
    }
    failOn = null;
    const client = {
      prepareSync(query: string) {
        if (failOn?.test(query)) throw new Error('disk full');
        const statement = sqlite.prepare(query);
        statement.setReturnArrays(true);
        return {
          executeForRawResultSync(params: import('node:sqlite').SQLInputValue[]) {
            const rows = statement.all(...params);
            return { getAllSync: () => rows };
          },
          executeSync(params: import('node:sqlite').SQLInputValue[]) {
            const { changes, lastInsertRowid } = statement.run(...params);
            return { changes, lastInsertRowId: Number(lastInsertRowid) };
          },
        };
      },
    } as unknown as SQLiteDatabase;
    db = drizzle(client, { schema });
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

  describe('addPlanTasks', () => {
    it('adds the given tasks with subtasks and leaves existing tasks unchanged', () => {
      const existing = store.tasks.create({ title: 'My own task', category: 'admin', deadline: null, links: [] });
      const items = generatePlan(profile).filter((t) => t.subtasks.length > 0).slice(0, 2);
      expect(addPlanTasks(db, items)).toBe(2);
      const saved = store.tasks.list();
      expect(saved.find((t) => t.id === existing.id)).toEqual(existing);
      expect(saved.map((t) => t.title).sort()).toEqual(['My own task', ...items.map((t) => t.title)].sort());
      const added = saved.filter((t) => t.id !== existing.id);
      expect(added.map((t) => t.deadline).sort()).toEqual(items.map((t) => t.deadline).sort());
      expect(store.subtasks.list().length).toBe(items.reduce((n, t) => n + t.subtasks.length, 0));
    });

    it('rolls back all added tasks when an insert fails', () => {
      failOn = /insert into "subtasks"/i;
      expect(() => addPlanTasks(db, generatePlan(profile).filter((t) => t.subtasks.length > 0))).toThrow('disk full');
      failOn = null;
      expect(store.tasks.list()).toEqual([]);
    });
  });

  describe('saveOnboarding', () => {
    const answers: Answers = {
      moveDate: '2026-12-01', movingFrom: 'London', destinationCity: 'Haifa', occupation: 'work',
      makingAliyah: true, hasPets: true, shipping: true, household: 'family',
    };

    it('saves the profile and the full plan', () => {
      const { profile: saved, inserted } = saveOnboarding(db, answers);
      expect(createProfileRepository(db).list()).toEqual([saved]);
      expect(inserted).toBeGreaterThan(0);
      expect(store.tasks.list().length).toBe(inserted);
    });

    it('rolls back the profile and tasks when a plan insert fails', () => {
      failOn = /insert into "subtasks"/i;
      expect(() => saveOnboarding(db, answers)).toThrow('disk full');
      failOn = null;
      expect(createProfileRepository(db).list()).toEqual([]);
      expect(store.tasks.list()).toEqual([]);
      expect(store.subtasks.list()).toEqual([]);
    });
  });
});
