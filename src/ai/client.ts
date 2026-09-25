import { isCalendarDate } from '../logic/dates';
import { CATEGORIES, type Category } from '../plan/templates';
import type { Snapshot } from './snapshot';

export type Suggestion = { title: string; category: Category; deadline: string | null; notes: string | null };
export type AiAnswer = { answer: string; suggestions: Suggestion[] };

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
      let body: { answer?: unknown; suggestions?: unknown };
      try {
        body = await res.json();
      } catch {
        throw new AiError('server');
      }
      const suggestions = Array.isArray(body?.suggestions) ? body.suggestions : [];
      return {
        answer: typeof body?.answer === 'string' ? body.answer : '',
        suggestions: suggestions.map(toSuggestion).filter((s): s is Suggestion => s !== null),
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
