import { handle, type Env } from '../worker';

const env: Env = { ANTHROPIC_API_KEY: 'test-key', INSTALL_TOKENS: 'tok-a, tok-b' };

const req = (body: unknown, token = 'tok-a', method = 'POST') =>
  new Request('https://proxy.test/', {
    method,
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: method === 'POST' ? JSON.stringify(body) : undefined,
  });

const claudeReply = (content: unknown[], stop_reason = 'tool_use') =>
  jest.fn(async (_url: string, _init: RequestInit) => new Response(JSON.stringify({ stop_reason, content }), { status: 200 }));

const good = { snapshot: { tasks: [{ title: 'Book flight', done: false }] }, question: 'What am I forgetting?' };
let t = 0;
const nextNow = () => (t += 10 * 60_000); // fresh rate-limit window per test

describe('proxy worker', () => {
  it('rejects missing or unknown tokens', async () => {
    const f = jest.fn();
    expect((await handle(req(good, 'nope'), env, f, nextNow())).status).toBe(401);
    expect((await handle(req(good, ''), env, f, nextNow())).status).toBe(401);
    expect(f).not.toHaveBeenCalled();
  });

  it('rejects non-POST and bad bodies', async () => {
    const f = jest.fn();
    expect((await handle(req(null, 'tok-a', 'GET'), env, f, nextNow())).status).toBe(405);
    expect((await handle(req({ snapshot: {} }), env, f, nextNow())).status).toBe(400);
    expect((await handle(req(null), env, f, nextNow())).status).toBe(400);
    expect((await handle(req({ snapshot: null, question: 'x' }), env, f, nextNow())).status).toBe(400);
    expect((await handle(req({ snapshot: [], question: 'x' }), env, f, nextNow())).status).toBe(400);
    expect(f).not.toHaveBeenCalled();
  });

  it('calls Claude with the key and tool, returns structured suggestions', async () => {
    const suggestion = { title: 'Apostille birth certificate', category: 'documents', deadline: null, notes: null };
    const f = claudeReply([
      { type: 'text', text: 'A couple of things.' },
      { type: 'tool_use', id: 'tu_1', name: 'suggest_tasks', input: { suggestions: [suggestion] } },
    ]);
    const res = await handle(req(good), env, f, nextNow());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      answer: 'A couple of things.', suggestions: [suggestion], shown: [], reschedules: [], fun: [],
    });

    const [url, init] = f.mock.calls[0] as [string, { headers: Record<string, string>; body: string }];
    expect(url).toBe('https://api.anthropic.com/v1/messages');
    expect(init.headers['x-api-key']).toBe('test-key');
    const sent = JSON.parse(init.body);
    expect(sent.model).toBe('claude-opus-5-5');
    expect(sent.tools[0].name).toBe('suggest_tasks');
    expect(sent.messages[0].content).toContain('Book flight');
  });

  it('maps upstream errors and refusals', async () => {
    const down = jest.fn().mockResolvedValue(new Response('x', { status: 500 }));
    expect((await handle(req(good), env, down, nextNow())).status).toBe(502);
    const offline = jest.fn(async (_url: string, _init: RequestInit): Promise<Response> => {
      throw new Error('network');
    });
    expect((await handle(req(good), env, offline, nextNow())).status).toBe(502);
    const refused = claudeReply([], 'refusal');
    expect((await handle(req(good, 'tok-b'), env, refused, nextNow())).status).toBe(422);
  });

  it('rate limits per token', async () => {
    const f = claudeReply([{ type: 'text', text: 'ok' }], 'end_turn');
    const now = nextNow();
    const statuses: number[] = [];
    for (let i = 0; i < 11; i++) statuses.push((await handle(req(good), env, f, now)).status);
    expect(statuses.slice(0, 10).every((s) => s === 200)).toBe(true);
    expect(statuses[10]).toBe(429);
    expect((await handle(req(good, 'tok-b'), env, f, now)).status).toBe(200);
  });

  it('uses the Cloudflare rate-limit binding when present', async () => {
    const limited: Env = { ...env, LIMITER: { limit: jest.fn().mockResolvedValue({ success: false }) } };
    expect((await handle(req(good), limited, jest.fn(), nextNow())).status).toBe(429);
  });

  it('rejects oversized and malformed bodies before calling Claude', async () => {
    const f = jest.fn();
    const big = { ...good, question: 'x'.repeat(40_000) };
    const tooLarge = await handle(req(big), env, f, nextNow());
    expect(tooLarge.status).toBe(413);
    expect(await tooLarge.json()).toEqual({ error: 'too_large' });
    const malformed = new Request('https://proxy.test/', {
      method: 'POST', headers: { authorization: 'Bearer tok-a' }, body: '{not json',
    });
    const bad = await handle(malformed, env, f, nextNow());
    expect(bad.status).toBe(400);
    expect(await bad.json()).toEqual({ error: 'bad_json' });
    expect(f).not.toHaveBeenCalled();
  });

  it('tolerates a reply with no content array', async () => {
    const f = jest.fn(async (_url: string, _init: RequestInit) =>
      new Response(JSON.stringify({ stop_reason: 'end_turn' }), { status: 200 }));
    const res = await handle(req(good), env, f, nextNow());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ answer: '', suggestions: [], shown: [], reschedules: [], fun: [] });
  });

  const withRefs = {
    snapshot: { tasks: [{ ref: 't1', title: 'Open bank account' }, { ref: 't2', title: 'Pay deposit' }] },
    question: 'Show me everything involving money',
  };

  it('sends all tools, refs guidance and today in the system prompt', async () => {
    const f = claudeReply([{ type: 'text', text: 'ok' }], 'end_turn');
    await handle(req(withRefs), env, f, Date.UTC(2026, 8, 27, 12));
    const sent = JSON.parse((f.mock.calls[0][1] as { body: string }).body);
    expect(sent.tools.map((x: { name: string }) => x.name))
      .toEqual(['suggest_tasks', 'show_tasks', 'reschedule_tasks', 'suggest_fun']);
    expect(sent.tools.every((x: { strict: boolean }) => x.strict)).toBe(true);
    expect(sent.tool_choice).toEqual({ type: 'auto' });
    expect(sent.system).toContain('2026-09-27');
    expect(sent.system).toContain('ref');
  });

  it('returns shown refs, dropping refs not in the snapshot', async () => {
    const f = claudeReply([
      { type: 'text', text: 'These two.' },
      { type: 'tool_use', id: 'tu_1', name: 'show_tasks', input: { refs: ['t1', 't2', 't9', 42] } },
    ]);
    const body = await (await handle(req(withRefs), env, f, nextNow())).json();
    expect(body).toEqual({ answer: 'These two.', suggestions: [], shown: ['t1', 't2'], reschedules: [], fun: [] });
  });

  it('reads refs from the app snapshot openTasks and doneTasks', async () => {
    const f = claudeReply([
      { type: 'tool_use', id: 'tu_1', name: 'show_tasks', input: { refs: ['t1', 't2', 't3'] } },
    ]);
    const appSnap = { openTasks: [{ ref: 't1', title: 'A' }], doneTasks: [{ ref: 't2', title: 'B' }] };
    const body = await (await handle(req({ snapshot: appSnap, question: 'q' }), env, f, nextNow())).json();
    expect(body.shown).toEqual(['t1', 't2']);
  });

  it('returns reschedules, dropping unknown refs and bad dates', async () => {
    const f = claudeReply([
      { type: 'tool_use', id: 'tu_1', name: 'reschedule_tasks', input: { changes: [
        { ref: 't1', deadline: '2026-10-05' },
        { ref: 't2', deadline: 'next week' },
        { ref: 't7', deadline: '2026-10-05' },
        null,
      ] } },
    ]);
    const body = await (await handle(req(withRefs), env, f, nextNow())).json();
    expect(body.reschedules).toEqual([{ ref: 't1', deadline: '2026-10-05' }]);
    expect(body.shown).toEqual([]);
  });

  it('returns fun ideas', async () => {
    const idea = { title: 'Sunset at Gordon Beach', category: 'beaches' };
    const f = claudeReply([
      { type: 'text', text: 'Three ideas.' },
      { type: 'tool_use', id: 'tu_1', name: 'suggest_fun', input: { ideas: [idea] } },
    ]);
    const body = await (await handle(req(withRefs), env, f, nextNow())).json();
    expect(body).toEqual({ answer: 'Three ideas.', suggestions: [], shown: [], reschedules: [], fun: [idea] });
  });

  it('drops fun ideas with bad titles or unknown categories', async () => {
    const idea = { title: 'Hike Ein Gedi', category: 'hikes' };
    const f = claudeReply([
      { type: 'tool_use', id: 'tu_1', name: 'suggest_fun', input: { ideas: [
        idea, { title: 42, category: 'hikes' }, { title: ' ', category: 'places' },
        { title: 'Skydiving', category: 'extreme' }, null,
      ] } },
    ]);
    const body = await (await handle(req(withRefs), env, f, nextNow())).json();
    expect(body.fun).toEqual([idea]);
  });
});
