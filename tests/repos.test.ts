/** @jest-environment node */
import { drizzle } from 'drizzle-orm/expo-sqlite';
import type { SQLiteDatabase } from 'expo-sqlite';
import migrations from '../drizzle/migrations';
import * as schema from '../src/db/schema';
import {
  createProfileRepository, createTaskRepository, createSubtaskRepository,
  createMilestoneRepository, createBucketItemRepository,
} from '../src/db/repos';

const { DatabaseSync } = process.getBuiltinModule('node:sqlite') as typeof import('node:sqlite');

describe('repositories with real in-memory SQLite', () => {
  let sqlite: InstanceType<typeof DatabaseSync>;
  let repos: ReturnType<typeof makeRepositories>;

  function makeRepositories() {
    // Adapt only Expo's native statement boundary; Drizzle executes the actual queries.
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
    return {
      profile: createProfileRepository(db), tasks: createTaskRepository(db),
      subtasks: createSubtaskRepository(db), milestones: createMilestoneRepository(db),
      bucket: createBucketItemRepository(db),
    };
  }

  beforeEach(() => {
    sqlite = new DatabaseSync(':memory:');
    sqlite.exec('PRAGMA foreign_keys = ON');
    for (const entry of migrations.journal.entries) {
      const key = `m${String(entry.idx).padStart(4, '0')}`;
      sqlite.exec(migrations.migrations[key as keyof typeof migrations.migrations]);
    }
    repos = makeRepositories();
  });
  afterEach(() => sqlite.close());

  it('creates, lists, updates, and deletes profiles', () => {
    const first = repos.profile.create({ name: 'A', moveDate: '2026-12-01' });
    const second = repos.profile.create({ name: 'B' });
    expect(repos.profile.list()).toEqual([first, second]);
    expect(second.moveDate).toBeNull();
    expect(repos.profile.update(first.id, { name: 'Updated', moveDate: null }))
      .toEqual({ ...first, name: 'Updated', moveDate: null });
    expect(repos.profile.update(first.id, {})).toEqual(repos.profile.list()[0]);
    expect(repos.profile.delete(first.id)?.id).toBe(first.id);
    expect(repos.profile.list()).toEqual([second]);
    expect(repos.profile.update(first.id, { name: 'Missing' })).toBeUndefined();
    expect(repos.profile.delete(first.id)).toBeUndefined();
  });

  it('round-trips task metadata and toggles done in both directions', () => {
    const first = repos.tasks.create({ title: 'Pack', category: 'moving' });
    const second = repos.tasks.create({ title: 'Book', category: 'travel' });
    expect(first).toMatchObject({ done: false, links: [], notes: null });
    const changes = {
      title: 'Pack bags', category: 'home', deadline: '2026-12-01', notes: 'Private note',
      links: ['https://example.com'], reminderAt: '2026-11-30T09:00:00Z',
    };
    expect(repos.tasks.update(first.id, changes)).toEqual({ ...first, ...changes });
    expect(repos.tasks.toggleDone(first.id)?.done).toBe(true);
    expect(repos.tasks.toggleDone(first.id)?.done).toBe(false);
    expect(repos.tasks.list()).toEqual([{ ...first, ...changes }, second]);
    expect(repos.tasks.update(first.id, { notes: null, links: [] }))
      .toMatchObject({ notes: null, links: [] });
    expect(repos.tasks.delete(first.id)?.id).toBe(first.id);
    expect(repos.tasks.list()).toEqual([second]);
    expect(repos.tasks.toggleDone(first.id)).toBeUndefined();
    expect(repos.tasks.update(first.id, { title: 'Missing' })).toBeUndefined();
    expect(repos.tasks.delete(first.id)).toBeUndefined();
  });

  it('filters subtasks by task and enforces foreign keys and cascade deletion', () => {
    const task = repos.tasks.create({ title: 'Pack', category: 'moving' });
    const other = repos.tasks.create({ title: 'Book', category: 'travel' });
    const first = repos.subtasks.create({ taskId: task.id, title: 'Clothes' });
    const second = repos.subtasks.create({ taskId: other.id, title: 'Flight' });
    expect(first.done).toBe(false);
    expect(repos.subtasks.list()).toEqual([first, second]);
    expect(repos.subtasks.listByTaskId(task.id)).toEqual([first]);
    expect(repos.subtasks.listByTaskId(999)).toEqual([]);
    expect(repos.subtasks.update(first.id, { title: 'Shoes', done: true }))
      .toEqual({ ...first, title: 'Shoes', done: true });
    expect(() => repos.subtasks.create({ taskId: 999, title: 'Orphan' })).toThrow();
    expect(() => repos.subtasks.update(first.id, { taskId: 999 })).toThrow();
    expect(repos.subtasks.delete(second.id)).toEqual(second);
    repos.tasks.delete(task.id);
    expect(repos.subtasks.list()).toEqual([]);
    expect(repos.subtasks.update(first.id, { done: false })).toBeUndefined();
    expect(repos.subtasks.delete(first.id)).toBeUndefined();
  });

  it('creates, lists, updates, and deletes milestones', () => {
    const first = repos.milestones.create({ title: 'Arrive', date: '2026-12-01' });
    const second = repos.milestones.create({ title: 'Settle in' });
    expect(second).toMatchObject({ date: null, done: false });
    expect(repos.milestones.update(first.id, { title: 'Arrived', date: null, done: true }))
      .toEqual({ ...first, title: 'Arrived', date: null, done: true });
    expect(repos.milestones.list()).toHaveLength(2);
    expect(repos.milestones.delete(first.id)?.id).toBe(first.id);
    expect(repos.milestones.list()).toEqual([second]);
    expect(repos.milestones.update(first.id, { done: false })).toBeUndefined();
    expect(repos.milestones.delete(first.id)).toBeUndefined();
  });

  it('creates, lists, updates, and deletes bucket items', () => {
    const first = repos.bucket.create({ title: 'Visit Haifa', notes: 'Weekend' });
    const second = repos.bucket.create({ title: 'Visit Eilat' });
    expect(second).toMatchObject({ notes: null, done: false });
    expect(repos.bucket.update(first.id, { title: 'Haifa trip', notes: null, done: true }))
      .toEqual({ ...first, title: 'Haifa trip', notes: null, done: true });
    expect(repos.bucket.list()).toHaveLength(2);
    expect(repos.bucket.delete(first.id)?.id).toBe(first.id);
    expect(repos.bucket.list()).toEqual([second]);
    expect(repos.bucket.update(first.id, { done: false })).toBeUndefined();
    expect(repos.bucket.delete(first.id)).toBeUndefined();
  });
});
