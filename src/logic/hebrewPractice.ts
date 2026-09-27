// Practice sessions over the Hebrew catalogue. Pure: dates are local YYYY-MM-DD strings.
import { HEBREW_TOPICS, PHRASES, type HebrewTopic, type Phrase } from '../hebrew/phrases';
import { dueItems, isLearned, type Grade, type SrsState } from './srs';

export type PracticeMode = 'flashcards' | 'choice';
export type ProgressRow = Pick<SrsState, 'box' | 'dueDate'> & { itemId: string };

export const SESSION_SIZE = 20;
/** Daily queue limits for "Start today's review". */
export const DAILY_LIMITS = { newPerDay: 10, maxReviews: SESSION_SIZE };

export interface CatalogueItem {
  phrase: Phrase;
  topic: HebrewTopic;
}

const CATALOGUE = new Map<string, CatalogueItem>(
  HEBREW_TOPICS.flatMap((topic) => PHRASES[topic].map((phrase) => [phrase.id, { phrase, topic }] as const)),
);
export const ALL_ITEM_IDS: readonly string[] = [...CATALOGUE.keys()];

export function findItem(id: string): CatalogueItem | undefined {
  return CATALOGUE.get(id);
}

export function isPracticeMode(value: unknown): value is PracticeMode {
  return value === 'flashcards' || value === 'choice';
}

export function isHebrewTopic(value: unknown): value is HebrewTopic {
  return typeof value === 'string' && (HEBREW_TOPICS as readonly string[]).includes(value);
}

/** Local calendar date as YYYY-MM-DD. */
export function localDate(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Reviews already seen and due on or before today (new items are not counted). */
export function dueReviewCount(rows: readonly ProgressRow[], today: string): number {
  return rows.filter((row) => CATALOGUE.has(row.itemId) && row.dueDate <= today).length;
}

/** Items at or above the learned box. */
export function learnedCount(rows: readonly ProgressRow[], ids: readonly string[] = ALL_ITEM_IDS): number {
  const wanted = new Set(ids);
  return rows.filter((row) => wanted.has(row.itemId) && isLearned(row)).length;
}

/**
 * Items for one session. Without a topic: today's due queue. With a topic: that topic's due and new
 * items first, then the rest of the topic, so a topic can always be practised.
 */
export function buildSession(rows: readonly ProgressRow[], today: string, topic?: HebrewTopic): string[] {
  if (!topic) return dueItems(ALL_ITEM_IDS, rows, today, DAILY_LIMITS).slice(0, SESSION_SIZE);
  const ids = PHRASES[topic].map((phrase) => phrase.id);
  const first = dueItems(ids, rows, today, { newPerDay: ids.length, maxReviews: ids.length });
  const picked = new Set(first);
  return [...first, ...ids.filter((id) => !picked.has(id))].slice(0, SESSION_SIZE);
}

/**
 * Four English answers for an item: the right one plus three distractors from the same topic
 * (topped up from other topics if it is small), in shuffled order.
 */
export function choiceOptions(itemId: string, random: () => number = Math.random): string[] {
  const item = CATALOGUE.get(itemId);
  if (!item) return [];
  const answer = item.phrase.english;
  const pool = (phrases: readonly Phrase[]) => shuffle(
    [...new Set(phrases.map((p) => p.english).filter((english) => english !== answer))], random);
  const distractors = pool(PHRASES[item.topic]);
  if (distractors.length < 3) {
    const others = pool(ALL_ITEM_IDS.map((id) => CATALOGUE.get(id)!.phrase)).filter((e) => !distractors.includes(e));
    distractors.push(...others);
  }
  return shuffle([answer, ...distractors.slice(0, 3)], random);
}

export function gradeForChoice(correct: boolean): Grade {
  return correct ? 'good' : 'again';
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
