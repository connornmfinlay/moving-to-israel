// Thin Claude proxy (Cloudflare Worker). Holds the API key; the app never sees it.
// Secrets: ANTHROPIC_API_KEY, INSTALL_TOKENS (comma-separated per-install tokens).
export interface Env {
  ANTHROPIC_API_KEY: string;
  INSTALL_TOKENS: string;
  LIMITER?: { limit(o: { key: string }): Promise<{ success: boolean }> };
}

type Fetch = (url: string, init: RequestInit) => Promise<Response>;
const MODEL = 'claude-opus-5';
const [WINDOW_MS, MAX_PER_WINDOW, MAX_BODY] = [60_000, 10, 32_000];
const hits = new Map<string, { start: number; count: number }>();

const SUGGEST_TOOL = {
  name: 'suggest_tasks',
  description: 'Return concrete move-checklist tasks the user may be forgetting.',
  strict: true,
  input_schema: {
    type: 'object',
    additionalProperties: false,
    required: ['suggestions'],
    properties: {
      suggestions: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['title', 'category', 'deadline', 'notes'],
          properties: {
            title: { type: 'string' },
            category: { type: 'string' },
            deadline: { type: ['string', 'null'], description: 'ISO date YYYY-MM-DD' },
            notes: { type: ['string', 'null'] },
          },
        },
      },
    },
  },
};

const SYSTEM =
  'You help one person plan a move to Israel. You get a JSON snapshot of their tasks and timeline ' +
  'and a question. Answer briefly, and always call suggest_tasks with any new tasks (empty list if none). ' +
  'Do not repeat tasks already in the snapshot.';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

async function allowed(env: Env, token: string, now: number): Promise<boolean> {
  if (env.LIMITER) return (await env.LIMITER.limit({ key: token })).success;
  const h = hits.get(token);
  if (!h || now - h.start > WINDOW_MS) {
    hits.set(token, { start: now, count: 1 });
    return true;
  }
  return ++h.count <= MAX_PER_WINDOW;
}

export async function handle(req: Request, env: Env, fetchImpl: Fetch = fetch, now = Date.now()) {
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer /, '');
  const tokens = (env.INSTALL_TOKENS ?? '').split(',').map((t) => t.trim()).filter(Boolean);
  if (!token || !tokens.includes(token)) return json({ error: 'unauthorized' }, 401);
  if (!(await allowed(env, token, now))) return json({ error: 'rate_limited' }, 429);

  const raw = await req.text();
  if (raw.length > MAX_BODY) return json({ error: 'too_large' }, 413);
  let body: { snapshot?: unknown; question?: unknown } | null;
  try { body = JSON.parse(raw); } catch { return json({ error: 'bad_json' }, 400); }
  const snap = body?.snapshot;
  if (typeof body?.question !== 'string' || !body.question.trim() || !snap || typeof snap !== 'object' || Array.isArray(snap)) {
    return json({ error: 'bad_request' }, 400);
  }

  type Block = { type: string; name?: string; text?: string; input?: { suggestions?: unknown[] } };
  let msg: { stop_reason?: string; content?: Block[] } | null;
  try {
    const res = await fetchImpl('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01', 'anthropic-beta': 'server-side-fallback-2026-07-01' },
      body: JSON.stringify({
        model: MODEL, max_tokens: 16000, fallbacks: 'default', system: SYSTEM,
        tools: [SUGGEST_TOOL], tool_choice: { type: 'auto' },
        messages: [{ role: 'user', content: `Snapshot:\n${JSON.stringify(snap)}\n\nQuestion: ${body.question}` }],
      }),
    });
    if (!res.ok) return json({ error: 'upstream', status: res.status }, 502);
    msg = await res.json();
  } catch {
    return json({ error: 'upstream' }, 502);
  }
  if (msg?.stop_reason === 'refusal') return json({ error: 'refused' }, 422);
  const content = Array.isArray(msg?.content) ? msg.content : [];
  const text = content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
  const tool = content.find((b) => b.type === 'tool_use' && b.name === SUGGEST_TOOL.name);
  return json({ answer: text, suggestions: tool?.input?.suggestions ?? [] });
}

export default { fetch: (req: Request, env: Env) => handle(req, env) };
