import { HEBREW_TOPICS, PHRASES, type HebrewTopic, type Phrase } from '../hebrew/phrases';
import { daysUntil } from './dates';

// Open task categories that point at useful pre-move topics.
const PRE_MOVE_TOPICS: Partial<Record<string, HebrewTopic[]>> = {
  housing: ['apartment-hunting', 'home-and-furniture'],
  money: ['banking'],
  immigration: ['bureaucracy'],
  work: ['work-and-office'],
  healthcare: ['pharmacy'],
};

// Practical after-arrival topics, taken a few at a time and rotated weekly from moving day.
const ARRIVED_TOPICS: HebrewTopic[] = [
  'shopping', 'transport', 'health', 'conversation',
  'supermarket', 'directions', 'phone-and-internet', 'greetings-basics',
  'cafe', 'food-and-restaurants', 'pharmacy', 'small-talk',
  'numbers', 'time-and-dates', 'emergencies', 'home-and-furniture',
];
const ARRIVED_BATCH = 4;

/**
 * Topics worth practising now. Before the move (or with no move date) they follow the
 * open task categories; from moving day on they rotate weekly through practical
 * everyday topics. Never empty.
 */
export function currentTopics(
  moveDate: string | null | undefined,
  openTaskCategories: readonly string[],
  now: Date = new Date(),
): HebrewTopic[] {
  const days = daysUntil(moveDate, now);
  if (days !== null && days <= 0) {
    const batches = ARRIVED_TOPICS.length / ARRIVED_BATCH;
    const start = (Math.floor(-days / 7) % batches) * ARRIVED_BATCH;
    return ARRIVED_TOPICS.slice(start, start + ARRIVED_BATCH);
  }
  const wanted = new Set(openTaskCategories.flatMap((category) => PRE_MOVE_TOPICS[category] ?? []));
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
