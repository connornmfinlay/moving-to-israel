import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { type AiClient, AiError, createAiClient } from '../src/ai/client';
import { buildSnapshot, type Snapshot } from '../src/ai/snapshot';
import { ForgettingView } from '../src/components/Forgetting';
import { shiftReminder } from '../src/logic/dates';

const snapshot: Snapshot = {
  today: '2026-09-27',
  moveDate: '2027-03-01',
  circumstances: {
    movingFrom: 'UK', destinationCity: 'Tel Aviv', occupation: null,
    makingAliyah: true, hasPets: false, shipping: null, household: null,
  },
  openTasks: [],
  doneTasks: [],
};

const suggestions = [
  { title: 'Cancel UK gym', category: 'home-admin', deadline: '2027-02-01', notes: null },
  { title: 'Get vaccination records', category: 'healthcare', deadline: null, notes: 'Ask GP' },
];

const okFetch = () =>
  jest.fn(async () => new Response(JSON.stringify({ answer: 'A few things.', suggestions }), { status: 200 }));

async function setup(client: AiClient) {
  const onSave = jest.fn(async () => {});
  const loadSnapshot = jest.fn(async () => snapshot);
  await render(<ForgettingView client={client} loadSnapshot={loadSnapshot} onSave={onSave} />);
  return { onSave, loadSnapshot };
}

describe('ai client', () => {
  it('posts snapshot and question with the install token', async () => {
    const fetchImpl = okFetch();
    const result = await createAiClient({ url: 'https://p', token: 't', fetchImpl }).ask(snapshot, 'Q?');
    const [url, init] = (fetchImpl.mock.calls[0] as unknown as [string, RequestInit]);
    expect(url).toBe('https://p');
    expect((init.headers as Record<string, string>).authorization).toBe('Bearer t');
    expect(JSON.parse(init.body as string)).toEqual({ snapshot, question: 'Q?' });
    expect(result.suggestions).toHaveLength(2);
  });

  it('sanitises suggestions', async () => {
    const fetchImpl = jest.fn(async () =>
      new Response(JSON.stringify({ answer: 1, suggestions: [
        { title: '  ', category: 'money' },
        { title: 'Open bank', category: 'banking', deadline: 'soon', notes: '  ' },
      ] })));
    const result = await createAiClient({ url: 'u', token: 't', fetchImpl }).ask(snapshot, 'q');
    expect(result).toEqual({
      answer: '',
      suggestions: [{ title: 'Open bank', category: 'home-admin', deadline: null, notes: null }],
      shown: [],
      reschedules: [],
      fun: [],
    });
  });

  const row = (id: number, title: string, done: boolean, deadline: string | null) => ({
    id, title, category: 'banking', deadline, notes: 'secret', links: [], reminderAt: null,
    reminderNotificationId: null, done,
  });
  const withRefs = () => buildSnapshot(null, [
    row(41, 'Open bank account', false, '2026-10-01'),
    row(7, 'Pay deposit', true, null),
  ]);
  const reply = (body: object) => jest.fn(async () => new Response(JSON.stringify(body), { status: 200 }));

  it('maps shown and rescheduled refs to local task ids, dropping unknown refs and bad dates', async () => {
    const snap = withRefs();
    const fetchImpl = reply({
      answer: 'ok',
      shown: ['t1', 't2', 't9', 't1', 3],
      reschedules: [
        { ref: 't1', deadline: '2026-10-12' },
        { ref: 't2', deadline: '2026-02-30' },
        { ref: 't9', deadline: '2026-10-12' },
        { ref: 't2', deadline: 'soon' },
        null,
      ],
    });
    const result = await createAiClient({ url: 'u', token: 't', fetchImpl }).ask(snap, 'q');
    expect(result.shown).toEqual([41, 7]);
    expect(result.reschedules).toEqual([{ taskId: 41, title: 'Open bank account', from: '2026-10-01', to: '2026-10-12' }]);
    const sent = (fetchImpl.mock.calls[0] as unknown as [string, RequestInit])[1].body as string;
    expect(sent).toContain('"ref":"t1"');
    expect(sent).not.toMatch(/41|secret|"id"/);
  });

  it('drops refs when the snapshot has no local ref map', async () => {
    const copy = JSON.parse(JSON.stringify(withRefs())) as Snapshot;
    const fetchImpl = reply({ shown: ['t1'], reschedules: [{ ref: 't1', deadline: '2026-10-12' }] });
    const result = await createAiClient({ url: 'u', token: 't', fetchImpl }).ask(copy, 'q');
    expect(result.shown).toEqual([]);
    expect(result.reschedules).toEqual([]);
  });

  it('keeps fun ideas with bucket-list categories only', async () => {
    const fetchImpl = reply({ fun: [
      { title: ' Hike Masada ', category: 'hikes' },
      { title: 'Shuk', category: 'markets' },
      { title: '  ', category: 'beaches' },
      'x',
    ] });
    const result = await createAiClient({ url: 'u', token: 't', fetchImpl }).ask(snapshot, 'q');
    expect(result.fun).toEqual([{ title: 'Hike Masada', category: 'hikes' }]);
  });

  it.each([
    [401, 'unauthorized'], [429, 'rate_limited'], [422, 'refused'], [502, 'server'],
  ])('maps status %i to %s', async (status, kind) => {
    const fetchImpl = jest.fn(async () => new Response('{}', { status }));
    await expect(createAiClient({ url: 'u', token: 't', fetchImpl }).ask(snapshot, 'q')).rejects.toMatchObject({ kind });
  });

  it('reports offline when fetch throws and config when unset', async () => {
    const fetchImpl = jest.fn(async () => { throw new TypeError('Network request failed'); });
    await expect(createAiClient({ url: 'u', token: 't', fetchImpl }).ask(snapshot, 'q')).rejects.toMatchObject({ kind: 'offline' });
    await expect(createAiClient({ fetchImpl }).ask(snapshot, 'q')).rejects.toMatchObject({ kind: 'config' });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
});

describe('what am I forgetting screen', () => {
  it('only calls the AI after an explicit preset press', async () => {
    const fetchImpl = okFetch();
    const { loadSnapshot } = await setup(createAiClient({ url: 'u', token: 't', fetchImpl }));
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(loadSnapshot).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByRole('button', { name: '6 weeks out' }));
    await waitFor(() => expect(screen.getByText('Cancel UK gym')).toBeTruthy());
    expect(JSON.parse((fetchImpl.mock.calls[0] as unknown as [string, RequestInit])[1].body as string).question).toMatch(/6 weeks/);
    expect(screen.getByText('A few things.')).toBeTruthy();
  });

  it('saves only accepted suggestions', async () => {
    const { onSave } = await setup(createAiClient({ url: 'u', token: 't', fetchImpl: okFetch() }));
    await fireEvent.press(screen.getByRole('button', { name: 'This weekend' }));
    await waitFor(() => expect(screen.getByText('Get vaccination records')).toBeTruthy());

    expect(screen.getByRole('button', { name: 'Save accepted (0)' }).props.accessibilityState.disabled).toBe(true);
    await fireEvent.press(screen.getByRole('button', { name: 'Reject Cancel UK gym' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Accept Get vaccination records' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Save accepted (1)' }));

    await waitFor(() => expect(screen.getByText('Saved 1 task')).toBeTruthy());
    expect(onSave).toHaveBeenCalledWith([suggestions[1]]);
  });

  it('ignores a second save tap while saving', async () => {
    let finish = () => {};
    const onSave = jest.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
    await render(
      <ForgettingView client={createAiClient({ url: 'u', token: 't', fetchImpl: okFetch() })} loadSnapshot={async () => snapshot} onSave={onSave} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: '6 weeks out' }));
    await waitFor(() => expect(screen.getByText('Cancel UK gym')).toBeTruthy());
    await fireEvent.press(screen.getByRole('button', { name: 'Accept Cancel UK gym' }));
    const button = screen.getByRole('button', { name: 'Save accepted (1)' });
    // Both taps land while the first save is still pending.
    await fireEvent.press(button);
    await fireEvent.press(button);
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Save accepted (1)' }).props.accessibilityState.disabled).toBe(true);
    finish();
    await waitFor(() => expect(screen.getByText('Saved 1 task')).toBeTruthy());
  });

  it('keeps suggestions after a failed save so the user can retry', async () => {
    const onSave = jest.fn().mockRejectedValueOnce(new Error('db')).mockResolvedValueOnce(undefined);
    await render(
      <ForgettingView client={createAiClient({ url: 'u', token: 't', fetchImpl: okFetch() })} loadSnapshot={async () => snapshot} onSave={onSave} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: '6 weeks out' }));
    await waitFor(() => expect(screen.getByText('Cancel UK gym')).toBeTruthy());
    await fireEvent.press(screen.getByRole('button', { name: 'Accept Cancel UK gym' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Save accepted (1)' }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/Couldn't save/));
    expect(screen.getByText('Cancel UK gym')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Save accepted (1)' }));
    await waitFor(() => expect(screen.getByText('Saved 1 task')).toBeTruthy());
    expect(onSave).toHaveBeenCalledTimes(2);
  });

  it('shows an offline message', async () => {
    const fetchImpl = jest.fn(async () => { throw new TypeError('Network request failed'); });
    const { onSave } = await setup(createAiClient({ url: 'u', token: 't', fetchImpl }));
    await fireEvent.press(screen.getByRole('button', { name: '6 weeks out' }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/offline/));
    expect(onSave).not.toHaveBeenCalled();
  });

  it('shows server errors and allows retry', async () => {
    const ask = jest.fn()
      .mockRejectedValueOnce(new AiError('rate_limited'))
      .mockResolvedValueOnce({ answer: '', suggestions: [] });
    await setup({ ask });
    await fireEvent.press(screen.getByRole('button', { name: '6 weeks out' }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/Too many requests/));
    await fireEvent.press(screen.getByRole('button', { name: '6 weeks out' }));
    await waitFor(() => expect(screen.getByText('No new suggestions')).toBeTruthy());
  });

  const taskRow = (id: number, title: string, deadline: string | null) => ({
    id, title, category: 'banking', deadline, notes: null, links: [], reminderAt: null,
    reminderNotificationId: null, done: false,
  });
  const actions = {
    answer: 'Here is a plan.',
    suggestions: [],
    shown: [41],
    reschedules: [
      { taskId: 41, title: 'Open bank account', from: '2026-10-01', to: '2026-10-12' },
      { taskId: 42, title: 'Sell car', from: null, to: '2026-10-20' },
    ],
    fun: [{ title: 'Hike Masada', category: 'hikes' }, { title: 'Carmel market', category: 'markets' }],
  };
  const renderActions = async (extra: object = {}) => {
    const snap = buildSnapshot(null, [taskRow(41, 'Open bank account', '2026-10-01'), taskRow(42, 'Sell car', null)]);
    const ask = jest.fn(async () => actions);
    const props = {
      onApplyReschedules: jest.fn(async () => {}),
      onSaveFun: jest.fn(async () => {}),
      onOpenTask: jest.fn(),
      onSave: jest.fn(async () => {}),
      ...extra,
    };
    await render(<ForgettingView client={{ ask } as unknown as AiClient} loadSnapshot={async () => snap} {...props} />);
    return { ask, ...props };
  };

  it('asks a free-form question', async () => {
    const { ask } = await renderActions();
    expect(screen.getByRole('button', { name: 'Ask' }).props.accessibilityState.disabled).toBe(true);
    await fireEvent.changeText(screen.getByLabelText('Question'), 'When do I fly?');
    await fireEvent.press(screen.getByRole('button', { name: 'Ask' }));
    await waitFor(() => expect(screen.getByText('Here is a plan.')).toBeTruthy());
    expect(ask).toHaveBeenCalledWith(expect.anything(), 'When do I fly?');
  });

  it('opens shown tasks and applies only accepted reschedules', async () => {
    const { onApplyReschedules, onOpenTask } = await renderActions();
    await fireEvent.press(screen.getByRole('button', { name: 'Money' }));
    await waitFor(() => expect(screen.getByText('2026-10-01 -> 2026-10-12')).toBeTruthy());
    expect(screen.getByText('No deadline -> 2026-10-20')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Open Open bank account' }));
    expect(onOpenTask).toHaveBeenCalledWith(41);

    expect(screen.getByRole('button', { name: 'Apply (0)' }).props.accessibilityState.disabled).toBe(true);
    await fireEvent.press(screen.getByRole('button', { name: 'Accept Open bank account' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Reject Sell car' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Apply (1)' }));
    await waitFor(() => expect(screen.getByText('Rescheduled 1 task')).toBeTruthy());
    expect(onApplyReschedules).toHaveBeenCalledWith([actions.reschedules[0]]);
  });

  it('adds accepted fun ideas to the bucket list', async () => {
    const { onSaveFun, onApplyReschedules } = await renderActions();
    await fireEvent.press(screen.getByRole('button', { name: 'Three fun things' }));
    await waitFor(() => expect(screen.getByText('Hike Masada')).toBeTruthy());
    await fireEvent.press(screen.getByRole('button', { name: 'Accept Carmel market' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Add to bucket list (1)' }));
    await waitFor(() => expect(screen.getByText('Added 1 idea')).toBeTruthy());
    expect(onSaveFun).toHaveBeenCalledWith([actions.fun[1]]);
    expect(onApplyReschedules).not.toHaveBeenCalled();
  });

  it('prefills and asks the q param immediately', async () => {
    const { ask } = await renderActions({ initialQuestion: "What's left before I fly?" });
    await waitFor(() => expect(screen.getByText('Here is a plan.')).toBeTruthy());
    expect(ask).toHaveBeenCalledTimes(1);
    expect(ask).toHaveBeenCalledWith(expect.anything(), "What's left before I fly?");
    expect(screen.getByLabelText('Question').props.value).toBe("What's left before I fly?");
  });
});

describe('shiftReminder', () => {
  it('moves the reminder by the deadline shift and keeps it when there was no deadline', () => {
    const at = new Date(2026, 9, 1, 9, 30).toISOString();
    expect(shiftReminder(at, '2026-10-01', '2026-10-12')).toBe(new Date(2026, 9, 12, 9, 30).toISOString());
    expect(shiftReminder(at, null, '2026-10-12')).toBe(at);
  });
});
