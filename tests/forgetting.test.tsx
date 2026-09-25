import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { type AiClient, AiError, createAiClient } from '../src/ai/client';
import type { Snapshot } from '../src/ai/snapshot';
import { ForgettingView } from '../src/components/Forgetting';

const snapshot: Snapshot = {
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
    expect(result).toEqual({ answer: '', suggestions: [{ title: 'Open bank', category: 'home-admin', deadline: null, notes: null }] });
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
});
