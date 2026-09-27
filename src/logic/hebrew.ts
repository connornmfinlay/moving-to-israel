import { HEBREW_TOPICS, PHRASES, type HebrewTopic, type Phrase } from '../hebrew/phrases';
import { daysUntil } from './dates';

// Open task categories that point at a useful pre-move topic.
const PRE_MOVE_TOPICS: Partial<Record<string, HebrewTopic>> = {
  housing: 'apartment-hunting',
  money: 'banking',
  immigration: 'bureaucracy',
};

const ARRIVED_TOPICS: HebrewTopic[] = ['shopping', 'transport', 'health', 'conversation'];

/**
 * Topics worth practising now. Before the move (or with no move date) they follow the
 * open task categories; from moving day on they shift to everyday life. Never empty.
 */
export function currentTopics(
  moveDate: string | null | undefined,
  openTaskCategories: readonly string[],
  now: Date = new Date(),
): HebrewTopic[] {
  const days = daysUntil(moveDate, now);
  if (days !== null && days <= 0) return [...ARRIVED_TOPICS];
  const wanted = new Set(openTaskCategories.map((category) => PRE_MOVE_TOPICS[category]));
  const topics = HEBREW_TOPICS.filter((topic) => wanted.has(topic));
  return topics.length > 0 ? topics : ['conversation'];
}

/** One phrase from the given topics, stable for the whole local calendar day. */
export function phraseOfTheDay(topics: readonly HebrewTopic[], now: Date = new Date()): Phrase {
  const pool = (topics.length > 0 ? topics : ['conversation' as const])
    .flatMap((topic) => PHRASES[topic]);
  const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000;
  return pool[((day % pool.length) + pool.length) % pool.length];
}
