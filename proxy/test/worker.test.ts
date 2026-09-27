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
    expect(await res.json()).toEqual({ answer: 'A couple of things.', suggestions: [suggestion] });

    const [url, init] = f.mock.calls[0] as [string, { headers: Record<string, string>; body: string }];
    expect(url).toBe('https://api.anthropic.com/v1/messages');
    expect(init.headers['x-api-key']).toBe('test-key');
    const sent = JSON.parse(init.body);
    expect(sent.model).toBe('claude-opus-5');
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
    expect(await res.json()).toEqual({ answer: '', suggestions: [] });
  });
});
