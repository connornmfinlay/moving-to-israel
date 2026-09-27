/** @jest-environment node */
import { drizzle } from 'drizzle-orm/expo-sqlite';
import type { SQLiteDatabase } from 'expo-sqlite';
import migrations from '../drizzle/migrations';
import * as schema from '../src/db/schema';
import {
  createProfileRepository, createTaskRepository, createSubtaskRepository,
  createMilestoneRepository, createBucketItemRepository, createBudgetItemRepository,
  createPlaceRepository, PLACE_CATEGORIES, createJournalRepository, createHebrewLearnedRepository,
  createAdventureRepository, createHebrewProgressRepository,
} from '../src/db/repos';
import { ADVENTURE_SEEDS } from '../src/settling/adventures';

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
      bucket: createBucketItemRepository(db), budget: createBudgetItemRepository(db),
      places: createPlaceRepository(db), journal: createJournalRepository(db),
      hebrew: createHebrewLearnedRepository(db), adventures: createAdventureRepository(db),
      progress: createHebrewProgressRepository(db),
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
    expect(repos.subtasks.toggleDone(first.id)?.done).toBe(true);
    expect(repos.subtasks.toggleDone(first.id)?.done).toBe(false);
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
    expect(repos.subtasks.toggleDone(first.id)).toBeUndefined();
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

  it('defaults bucket item category to wishes and toggles done', () => {
    const item = repos.bucket.create({ title: 'Visit Haifa' });
    expect(item.category).toBe('wishes');
    expect(repos.bucket.toggleDone(item.id)?.done).toBe(true);
    expect(repos.bucket.toggleDone(item.id)?.done).toBe(false);
    repos.bucket.delete(item.id);
    expect(repos.bucket.toggleDone(item.id)).toBeUndefined();
  });

  it('round-trips the profile budget target', () => {
    const created = repos.profile.create({ name: 'A' });
    expect(created.budgetTarget).toBeNull();
    expect(repos.profile.update(created.id, { budgetTarget: 25000 })?.budgetTarget).toBe(25000);
    expect(repos.profile.list()[0].budgetTarget).toBe(25000);
    expect(repos.profile.update(created.id, { budgetTarget: null })?.budgetTarget).toBeNull();
  });

  it('creates, lists, updates, and deletes budget items', () => {
    const first = repos.budget.create({ title: 'Flights', category: 'flights', estimate: 1200 });
    const second = repos.budget.create({ title: 'Deposit', category: 'deposits' });
    expect(first).toMatchObject({ estimate: 1200, spent: 0 });
    expect(second).toMatchObject({ estimate: 0, spent: 0 });
    expect(repos.budget.list()).toEqual([first, second]);
    expect(repos.budget.update(first.id, { spent: 1100, category: 'other' }))
      .toEqual({ ...first, spent: 1100, category: 'other' });
    expect(repos.budget.update(first.id, {})).toEqual(repos.budget.list()[0]);
    expect(repos.budget.delete(first.id)?.id).toBe(first.id);
    expect(repos.budget.list()).toEqual([second]);
    expect(repos.budget.update(first.id, { spent: 1 })).toBeUndefined();
    expect(repos.budget.delete(first.id)).toBeUndefined();
  });

  it('creates, lists, updates, and deletes places', () => {
    const first = repos.places.create({
      name: 'Carmel Market', category: 'restaurant', latitude: 32.0684, longitude: 34.7686,
      notes: 'Hummus stall',
    });
    const second = repos.places.create({
      name: 'Gordon Beach', category: 'beach', latitude: 32.0836, longitude: 34.7677,
    });
    expect(second.notes).toBeNull();
    expect(repos.places.list()).toEqual([first, second]);
    expect(repos.places.update(first.id, { category: 'cafe', notes: null, latitude: 32.07 }))
      .toEqual({ ...first, category: 'cafe', notes: null, latitude: 32.07 });
    expect(repos.places.update(first.id, {})).toEqual(repos.places.list()[0]);
    expect(repos.places.delete(first.id)?.id).toBe(first.id);
    expect(repos.places.list()).toEqual([second]);
    expect(repos.places.update(first.id, { name: 'Missing' })).toBeUndefined();
    expect(repos.places.delete(first.id)).toBeUndefined();
  });

  it('creates, lists by date then id, updates, and deletes journal entries', () => {
    const landed = repos.journal.create({ date: '2027-03-10', title: 'Landed' });
    const flight = repos.journal.create({ date: '2027-01-05', title: 'Got my flight', body: 'TLV' });
    const keys = repos.journal.create({ date: '2027-03-10', title: 'Got the keys' });
    expect(landed.body).toBeNull();
    expect(repos.journal.list()).toEqual([flight, landed, keys]);
    expect(repos.journal.update(flight.id, { date: '2027-04-01', body: null }))
      .toEqual({ ...flight, date: '2027-04-01', body: null });
    expect(repos.journal.list().map((entry) => entry.title))
      .toEqual(['Landed', 'Got the keys', 'Got my flight']);
    expect(repos.journal.update(landed.id, {})).toEqual(landed);
    expect(repos.journal.delete(landed.id)?.id).toBe(landed.id);
    expect(repos.journal.update(landed.id, { title: 'Missing' })).toBeUndefined();
    expect(repos.journal.delete(landed.id)).toBeUndefined();
  });

  it('marks, lists by learned time, and unmarks learned Hebrew phrases', () => {
    const later = repos.hebrew.markLearned('chat-shalom', new Date('2027-03-02T09:00:00Z'));
    const first = repos.hebrew.markLearned('bank-atm', new Date('2027-03-01T09:00:00Z'));
    expect(first).toEqual({ phraseId: 'bank-atm', learnedAt: '2027-03-01T09:00:00.000Z' });
    expect(repos.hebrew.markLearned('chat-shalom', new Date('2027-04-01T09:00:00Z'))).toEqual(later);
    expect(repos.hebrew.list()).toEqual([first, later]);
    expect(repos.hebrew.unmark('bank-atm')).toEqual(first);
    expect(repos.hebrew.unmark('bank-atm')).toBeUndefined();
    expect(repos.hebrew.list()).toEqual([later]);
  });

  it('gets, lists, and upserts Hebrew progress', () => {
    const state = { box: 1, dueDate: '2027-03-11', correct: 1, wrong: 0, lastReviewedAt: '2027-03-10' };
    expect(repos.progress.get('chat-shalom')).toBeUndefined();
    const created = repos.progress.upsert('chat-shalom', state);
    expect(created).toEqual({ itemId: 'chat-shalom', ...state });
    repos.progress.upsert('bank-atm', { ...state, box: 0 });
    const updated = repos.progress.upsert('chat-shalom', { ...state, box: 2, dueDate: '2027-03-14', correct: 2 });
    expect(updated).toEqual({ itemId: 'chat-shalom', ...state, box: 2, dueDate: '2027-03-14', correct: 2 });
    expect(repos.progress.get('chat-shalom')).toEqual(updated);
    expect(repos.progress.list().map((row) => row.itemId)).toEqual(['bank-atm', 'chat-shalom']);
  });

  it('increments daily Hebrew activity and lists it by range', () => {
    expect(repos.progress.recordActivity('2027-03-10', { reviews: 1, correct: 1 })).toEqual({
      date: '2027-03-10', reviews: 1, correct: 1, typingChars: 0, typingMs: 0, typingErrors: 0,
    });
    expect(repos.progress.recordActivity('2027-03-10', { reviews: 2, typingChars: 40, typingMs: 9000, typingErrors: 3 }))
      .toEqual({ date: '2027-03-10', reviews: 3, correct: 1, typingChars: 40, typingMs: 9000, typingErrors: 3 });
    repos.progress.recordActivity('2027-03-08', { reviews: 5 });
    repos.progress.recordActivity('2027-03-12', { typingChars: 10 });
    expect(repos.progress.listActivity().map((row) => row.date)).toEqual(['2027-03-08', '2027-03-10', '2027-03-12']);
    expect(repos.progress.listActivity({ from: '2027-03-09', to: '2027-03-12' }).map((row) => row.date))
      .toEqual(['2027-03-10', '2027-03-12']);
    expect(repos.progress.listActivity({ to: '2027-03-09' }).map((row) => row.date)).toEqual(['2027-03-08']);
  });

  it('seeds legacy learned phrases as learned progress, idempotently', () => {
    expect(repos.progress.seedFromLearned('2027-03-10')).toBe(0);
    repos.hebrew.markLearned('chat-shalom', new Date('2027-03-02T09:00:00Z'));
    repos.hebrew.markLearned('bank-atm', new Date('2027-03-01T09:00:00Z'));
    repos.progress.upsert('bank-atm', { box: 0, dueDate: '2027-03-10', correct: 0, wrong: 1, lastReviewedAt: '2027-03-09' });
    expect(repos.progress.seedFromLearned('2027-03-10')).toBe(1);
    expect(repos.progress.get('chat-shalom')).toEqual({
      itemId: 'chat-shalom', box: 3, dueDate: '2027-03-17', correct: 0, wrong: 0, lastReviewedAt: '2027-03-02',
    });
    expect(repos.progress.get('bank-atm')?.box).toBe(0);
    expect(repos.progress.seedFromLearned('2027-03-11')).toBe(0);
    expect(repos.progress.list()).toHaveLength(2);
    expect(repos.hebrew.list()).toHaveLength(2);
  });

  it('seeds adventures only when empty', () => {
    expect(repos.adventures.seedIfEmpty()).toBe(ADVENTURE_SEEDS.length);
    expect(repos.adventures.seedIfEmpty()).toBe(0);
    const list = repos.adventures.list();
    expect(list.map((a) => a.title)).toEqual([...ADVENTURE_SEEDS]);
    expect(list[0]).toMatchObject({ done: false, doneAt: null });
  });

  it('does not reseed once any adventure exists', () => {
    expect(repos.adventures.seedIfEmpty(['Only one'])).toBe(1);
    expect(repos.adventures.seedIfEmpty()).toBe(0);
    expect(repos.adventures.list().map((a) => a.title)).toEqual(['Only one']);
  });

  it('toggles adventures done, setting and clearing done_at', () => {
    repos.adventures.seedIfEmpty(['Dead Sea']);
    const [{ id }] = repos.adventures.list();
    const now = new Date('2027-01-05T10:00:00Z');
    expect(repos.adventures.toggleDone(id, now)).toEqual({
      id, title: 'Dead Sea', done: true, doneAt: '2027-01-05T10:00:00.000Z',
    });
    expect(repos.adventures.toggleDone(id)).toEqual({ id, title: 'Dead Sea', done: false, doneAt: null });
    expect(repos.adventures.toggleDone(999)).toBeUndefined();
  });

  it('exports the place categories', () => {
    expect(PLACE_CATEGORIES).toEqual([
      'home', 'work', 'apartment', 'friends-family', 'cafe', 'restaurant', 'beach', 'gym',
      'community', 'hike', 'weekend-trip', 'other',
    ]);
  });
});
