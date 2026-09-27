/** @jest-environment node */
import { drizzle } from 'drizzle-orm/expo-sqlite';
import type { SQLiteDatabase } from 'expo-sqlite';
import migrations from '../drizzle/migrations';
import * as schema from '../src/db/schema';
import { createProfileRepository } from '../src/db/repos';
import {
  type Answers, QUESTIONS, firstInvalid, needsOnboarding, saveAnswers, toProfile, validateAnswer,
} from '../src/onboarding/questions';

const { DatabaseSync } = process.getBuiltinModule('node:sqlite') as typeof import('node:sqlite');

function makeRepo() {
  const sqlite = new DatabaseSync(':memory:');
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
  return { sqlite, repo: createProfileRepository(drizzle(client, { schema })) };
}

const full: Answers = {
  name: ' Dana ', moveDate: '2027-03-01', movingFrom: ' London ', destinationCity: 'Tel Aviv', occupation: 'work',
  makingAliyah: true, hasPets: false, shipping: true, household: 'family',
};

describe('onboarding questions', () => {
  it('asks every required topic, starting with an optional first name', () => {
    expect(QUESTIONS.map((q) => q.key)).toEqual([
      'name', 'moveDate', 'movingFrom', 'destinationCity', 'occupation',
      'makingAliyah', 'hasPets', 'shipping', 'household',
    ]);
  });

  it('requires a valid moving date and nothing else', () => {
    const dateQuestion = QUESTIONS.find((q) => q.key === 'moveDate')!;
    const rest = QUESTIONS.filter((q) => q !== dateQuestion);
    expect(validateAnswer(dateQuestion, {})).toBe('Moving date is required.');
    expect(validateAnswer(dateQuestion, { moveDate: '  ' })).toBe('Moving date is required.');
    expect(validateAnswer(dateQuestion, { moveDate: 'next spring' })).toMatch(/valid date/);
    expect(validateAnswer(dateQuestion, { moveDate: '2027-03-01' })).toBeNull();
    for (const q of rest) expect(validateAnswer(q, {})).toBeNull();
    expect(firstInvalid({})).toEqual({ index: 1, error: 'Moving date is required.' });
    expect(firstInvalid({ moveDate: '2027-03-01' })).toBeNull();
  });

  it('maps answers to a profile, trimming text and nulling skipped answers', () => {
    expect(toProfile({ moveDate: '2027-03-01', movingFrom: '  ' })).toEqual({
      name: '', moveDate: '2027-03-01', movingFrom: null, destinationCity: null, occupation: null,
      makingAliyah: null, hasPets: null, shipping: null, household: null,
    });
    expect(toProfile({ moveDate: '2027-03-01', name: '   ' }).name).toBe('');
    expect(toProfile(full)).toMatchObject({ name: 'Dana', movingFrom: 'London', makingAliyah: true, hasPets: false });
  });
});

describe('saving onboarding answers', () => {
  it('shows onboarding only until a profile is saved', () => {
    const { sqlite, repo } = makeRepo();
    expect(needsOnboarding(repo.list())).toBe(true);
    const saved = saveAnswers(repo, full);
    expect(repo.list()).toEqual([saved]);
    expect(saved).toMatchObject({ ...full, name: 'Dana', movingFrom: 'London' });
    expect(needsOnboarding(repo.list())).toBe(false);
    sqlite.close();
  });

  it('rejects a missing date without saving', () => {
    const { sqlite, repo } = makeRepo();
    expect(() => saveAnswers(repo, { ...full, moveDate: undefined })).toThrow('Moving date is required.');
    expect(repo.list()).toEqual([]);
    sqlite.close();
  });

  it('updates the existing profile instead of creating another', () => {
    const { sqlite, repo } = makeRepo();
    const existing = repo.create({ name: 'Me' });
    const saved = saveAnswers(repo, { moveDate: '2027-04-01', household: 'alone' });
    expect(saved).toMatchObject({ id: existing.id, name: 'Me', moveDate: '2027-04-01', household: 'alone' });
    expect(repo.list()).toHaveLength(1);
    expect(saveAnswers(repo, { name: 'Avi', moveDate: '2027-04-01' }).name).toBe('Avi');
    sqlite.close();
  });
});
