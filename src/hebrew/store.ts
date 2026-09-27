// Reads and writes Hebrew practice state through the progress repository.
import { createHebrewProgressRepository, type Db } from '../db/repos';
import { review, streak, type Grade } from '../logic/srs';
import type { ProgressRow } from '../logic/hebrewPractice';

export interface HebrewState {
  progress: ProgressRow[];
  streak: number;
}

export function loadHebrewState(db: Db, today: string): HebrewState {
  const repo = createHebrewProgressRepository(db);
  return { progress: repo.list(), streak: streak(repo.listActivity(), today).current };
}

/** Applies one graded answer to the item's progress and records it in today's activity. */
export function recordAnswer(db: Db, itemId: string, grade: Grade, today: string): void {
  const repo = createHebrewProgressRepository(db);
  const current = repo.get(itemId) ?? null;
  repo.upsert(itemId, review(current, grade, today));
  repo.recordActivity(today, { reviews: 1, correct: grade === 'again' ? 0 : 1 });
}
