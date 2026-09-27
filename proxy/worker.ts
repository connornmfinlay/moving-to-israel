// Thin Claude proxy (Cloudflare Worker). Holds the API key; the app never sees it.
// Secrets: ANTHROPIC_API_KEY, INSTALL_TOKENS (comma-separated per-install tokens).
export interface Env {
  ANTHROPIC_API_KEY: string;
  INSTALL_TOKENS: string;
  LIMITER?: { limit(o: { key: string }): Promise<{ success: boolean }> };
}

type Fetch = (url: string, init: RequestInit) => Promise<Response>;
const MODEL = 'claude-opus-5-5';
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

// Mirrors LIFE_CATEGORIES in src/components/LifeList.tsx (the worker is deployed standalone).
const FUN_CATEGORIES = ['places', 'restaurants', 'neighbourhoods', 'hikes', 'beaches', 'people', 'activities', 'events', 'wishes'];
const obj = (required: string[], properties: Record<string, unknown>) =>
  ({ type: 'object', additionalProperties: false, required, properties });

const SHOW_TOOL = {
  name: 'show_tasks',
  description: 'Show the user existing tasks from the snapshot that match their question (e.g. "everything involving money").',
  strict: true,
  input_schema: obj(['refs'], {
    refs: { type: 'array', items: { type: 'string' }, description: 'Task refs from the snapshot, e.g. "t3"' },
  }),
};

const RESCHEDULE_TOOL = {
  name: 'reschedule_tasks',
  description: 'Propose new deadlines for existing tasks when the user asks to move or postpone them. The user reviews before anything changes.',
  strict: true,
  input_schema: obj(['changes'], {
    changes: {
      type: 'array',
      items: obj(['ref', 'deadline'], {
        ref: { type: 'string', description: 'Task ref from the snapshot' },
        deadline: { type: 'string', description: 'New deadline, ISO date YYYY-MM-DD' },
      }),
    },
  }),
};

const FUN_TOOL = {
  name: 'suggest_fun',
  description: "Suggest fun things to plan or look forward to in Israel, for the user's bucket list.",
  strict: true,
  input_schema: obj(['ideas'], {
    ideas: {
      type: 'array',
      items: obj(['title', 'category'], { title: { type: 'string' }, category: { type: 'string', enum: FUN_CATEGORIES } }),
    },
  }),
};

const TOOLS = [SUGGEST_TOOL, SHOW_TOOL, RESCHEDULE_TOOL, FUN_TOOL];

const system = (today: string) =>
  'You help one person plan a move to Israel. You get a JSON snapshot of their tasks and timeline ' +
  `and a question. Today is ${today}. Answer briefly. Each task in the snapshot has a ref such as "t1"; ` +
  'always refer to tasks by that ref in tool calls, never by title or any other id. ' +
  'Only call the tools that fit the question: suggest_tasks for new tasks they may be forgetting ' +
  '(never repeat tasks already in the snapshot), show_tasks to point at existing tasks, ' +
  'reschedule_tasks to propose new deadlines for existing tasks, suggest_fun for fun things to plan. ' +
  'If none fit, just answer in text.';

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Refs the app put on snapshot tasks; model output naming any other ref is dropped. */
function knownRefs(snap: object): Set<string> {
  const s = snap as { tasks?: unknown; openTasks?: unknown; doneTasks?: unknown };
  const tasks = [s.tasks, s.openTasks, s.doneTasks].flatMap((l) => (Array.isArray(l) ? l : []));
  const refs = tasks.map((t) => (t as { ref?: unknown } | null)?.ref);
  return new Set(refs.filter((r): r is string => typeof r === 'string'));
}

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

  type Block = { type: string; name?: string; text?: string; input?: Record<string, unknown> };
  let msg: { stop_reason?: string; content?: Block[] } | null;
  try {
    const res = await fetchImpl('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01', 'anthropic-beta': 'server-side-fallback-2026-07-01' },
      body: JSON.stringify({
        model: MODEL, max_tokens: 16000, fallbacks: 'default', system: system(new Date(now).toISOString().slice(0, 10)),
        tools: TOOLS, tool_choice: { type: 'auto' },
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
  const list = (tool: string, key: string): unknown[] => {
    const v = content.find((b) => b.type === 'tool_use' && b.name === tool)?.input?.[key];
    return Array.isArray(v) ? v : [];
  };
  const refs = knownRefs(snap);
  const shown = list(SHOW_TOOL.name, 'refs').filter((r): r is string => typeof r === 'string' && refs.has(r));
  const reschedules = list(RESCHEDULE_TOOL.name, 'changes').flatMap((c) => {
    const { ref, deadline } = (c ?? {}) as { ref?: unknown; deadline?: unknown };
    return typeof ref === 'string' && refs.has(ref) && typeof deadline === 'string' && ISO_DAY.test(deadline)
      ? [{ ref, deadline }] : [];
  });
  const fun = list(FUN_TOOL.name, 'ideas').flatMap((i) => {
    const { title, category } = (i ?? {}) as { title?: unknown; category?: unknown };
    return typeof title === 'string' && title.trim() && typeof category === 'string' && FUN_CATEGORIES.includes(category)
      ? [{ title, category }] : [];
  });
  return json({
    answer: text,
    suggestions: list(SUGGEST_TOOL.name, 'suggestions'),
    shown,
    reschedules,
    fun,
  });
}

export default { fetch: (req: Request, env: Env) => handle(req, env) };
