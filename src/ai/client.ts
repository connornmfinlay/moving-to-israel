import { isCalendarDate } from '../logic/dates';
import { LIFE_CATEGORIES, type LifeCategory } from '../components/LifeList';
import { CATEGORIES, type Category } from '../plan/templates';
import { type Snapshot, type SnapshotTask, snapshotRefs } from './snapshot';

export type Suggestion = { title: string; category: Category; deadline: string | null; notes: string | null };
export type Reschedule = { taskId: number; title: string; from: string | null; to: string };
export type FunIdea = { title: string; category: LifeCategory };
export type AiAnswer = {
  answer: string;
  suggestions: Suggestion[];
  /** Task ids the AI pointed at. */
  shown: number[];
  reschedules: Reschedule[];
  fun: FunIdea[];
};

export type AiErrorKind = 'config' | 'offline' | 'unauthorized' | 'rate_limited' | 'refused' | 'server';

export class AiError extends Error {
  constructor(public kind: AiErrorKind) {
    super(`AI request failed: ${kind}`);
  }
}

export type AiClient = { ask(snapshot: Snapshot, question: string): Promise<AiAnswer> };

type Fetch = (url: string, init: RequestInit) => Promise<Response>;

const FALLBACK_CATEGORY: Category = 'home-admin';

function toSuggestion(raw: unknown): Suggestion | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Record<string, unknown>;
  const title = typeof s.title === 'string' ? s.title.trim() : '';
  if (!title) return null;
  const category = (CATEGORIES as readonly unknown[]).includes(s.category) ? (s.category as Category) : FALLBACK_CATEGORY;
  const deadline = typeof s.deadline === 'string' && isCalendarDate(s.deadline) ? s.deadline : null;
  const notes = typeof s.notes === 'string' && s.notes.trim() ? s.notes.trim() : null;
  return { title, category, deadline, notes };
}

type RefTask = { id: number; task: SnapshotTask };

/** Resolves proxy refs back to local tasks; refs not in this snapshot resolve to null. */
function refResolver(snapshot: Snapshot): (ref: unknown) => RefTask | null {
  const ids = snapshotRefs(snapshot);
  const byRef = new Map([...snapshot.openTasks, ...snapshot.doneTasks].map((t) => [t.ref, t]));
  return (ref) => {
    if (typeof ref !== 'string') return null;
    const id = ids.get(ref);
    const task = byRef.get(ref);
    return id !== undefined && task ? { id, task } : null;
  };
}

function toShown(raw: unknown[], resolve: ReturnType<typeof refResolver>): number[] {
  const ids = raw.map((r) => resolve(r)?.id).filter((id): id is number => id !== undefined);
  return [...new Set(ids)];
}

function toReschedule(raw: unknown, resolve: ReturnType<typeof refResolver>): Reschedule | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const hit = resolve(r.ref);
  if (!hit || typeof r.deadline !== 'string' || !isCalendarDate(r.deadline)) return null;
  return { taskId: hit.id, title: hit.task.title, from: hit.task.deadline ?? null, to: r.deadline };
}

function toFun(raw: unknown): FunIdea | null {
  if (!raw || typeof raw !== 'object') return null;
  const f = raw as Record<string, unknown>;
  const title = typeof f.title === 'string' ? f.title.trim() : '';
  if (!title || !(LIFE_CATEGORIES as readonly unknown[]).includes(f.category)) return null;
  return { title, category: f.category as LifeCategory };
}

const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const present = <T>(v: T | null): v is T => v !== null;

function errorKind(status: number): AiErrorKind {
  if (status === 401) return 'unauthorized';
  if (status === 429) return 'rate_limited';
  if (status === 422) return 'refused';
  return 'server';
}

// Talks to the proxy in proxy/worker.ts. Only the snapshot and question are sent.
export function createAiClient(opts: { url?: string; token?: string; fetchImpl?: Fetch }): AiClient {
  const fetchImpl = opts.fetchImpl ?? ((url, init) => fetch(url, init));
  return {
    async ask(snapshot, question) {
      if (!opts.url || !opts.token) throw new AiError('config');
      let res: Response;
      try {
        res = await fetchImpl(opts.url, {
          method: 'POST',
          headers: { 'content-type': 'application/json', authorization: `Bearer ${opts.token}` },
          body: JSON.stringify({ snapshot, question }),
        });
      } catch {
        throw new AiError('offline');
      }
      if (!res.ok) throw new AiError(errorKind(res.status));
      let body: { answer?: unknown; suggestions?: unknown; shown?: unknown; reschedules?: unknown; fun?: unknown };
      try {
        body = await res.json();
      } catch {
        throw new AiError('server');
      }
      const resolve = refResolver(snapshot);
      return {
        answer: typeof body?.answer === 'string' ? body.answer : '',
        suggestions: arr(body?.suggestions).map(toSuggestion).filter(present),
        shown: toShown(arr(body?.shown), resolve),
        reschedules: arr(body?.reschedules).map((r) => toReschedule(r, resolve)).filter(present),
        fun: arr(body?.fun).map(toFun).filter(present),
      };
    },
  };
}

export function defaultAiClient(): AiClient {
  return createAiClient({
    url: process.env.EXPO_PUBLIC_AI_PROXY_URL,
    token: process.env.EXPO_PUBLIC_AI_INSTALL_TOKEN,
  });
}
