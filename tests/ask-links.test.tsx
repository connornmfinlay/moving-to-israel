import { fireEvent, render, screen } from '@testing-library/react-native';
import { askHref } from '../src/components/AskChip';
import { Budget } from '../src/components/Budget';
import { Dashboard } from '../src/components/Dashboard';
import { LifeList } from '../src/components/LifeList';
import { TaskList } from '../src/components/TaskList';

const noop = () => {};

// Mirrors the app routes: onAsk={(q) => router.push(askHref(q))}.
function mockRouter() {
  const push = jest.fn();
  return { push, onAsk: (q: string) => push(askHref(q)) };
}

const toAssistant = (q: string) => ({ pathname: '/forgetting', params: { q } });

describe('assistant entry points', () => {
  it('builds an assistant href with q prefilled', () => {
    expect(askHref('Hello?')).toEqual(toAssistant('Hello?'));
  });

  it('dashboard chip asks what is left before the flight', async () => {
    const router = mockRouter();
    await render(<Dashboard moveDate={null} tasks={[]} onOpenTask={noop} onAsk={router.onAsk} />);
    await fireEvent.press(screen.getByRole('link', { name: "Ask: What's left before I fly?" }));
    expect(router.push).toHaveBeenCalledWith(toAssistant("What's left before I fly?"));
  });

  it('task list offers a per-category ask action', async () => {
    const router = mockRouter();
    const task = (id: number, category: string) => ({ id, title: `T${id}`, category, done: false, deadline: null });
    await render(
      <TaskList tasks={[task(1, 'home-admin'), task(2, 'visa')]} onToggleDone={noop} onOpenTask={noop} onAsk={router.onAsk} />,
    );
    await fireEvent.press(screen.getByRole('link', { name: 'Ask about Home admin' }));
    expect(router.push).toHaveBeenLastCalledWith(
      toAssistant('What should I know about the home admin part of my move?'),
    );
    expect(screen.getByRole('link', { name: 'Ask about Visa' })).toBeTruthy();
  });

  it('bucket list asks for three fun things to plan', async () => {
    const router = mockRouter();
    await render(
      <LifeList items={[]} onAdd={noop} onToggleDone={noop} onPickPhoto={noop} onRemovePhoto={noop} onAsk={router.onAsk} />,
    );
    await fireEvent.press(screen.getByRole('link', { name: 'Give me three fun things to plan' }));
    expect(router.push).toHaveBeenCalledWith(toAssistant('Give me three fun things to plan in Israel.'));
  });

  it('budget asks about missing costs without sending amounts', async () => {
    const router = mockRouter();
    const items = [{ id: 1, title: 'Flight', category: 'flights', estimate: 900, spent: 450 }];
    await render(
      <Budget items={items} target={5000} onSetTarget={noop} onAdd={noop} onUpdate={noop} onDelete={noop} onAsk={router.onAsk} />,
    );
    await fireEvent.press(screen.getByRole('link', { name: 'What costs am I missing?' }));
    expect(router.push).toHaveBeenCalledWith(toAssistant('What moving costs am I missing?'));
  });

  it('hides ask actions when no handler is given', async () => {
    await render(<Dashboard moveDate={null} tasks={[]} onOpenTask={noop} />);
    expect(screen.queryByRole('link', { name: "Ask: What's left before I fly?" })).toBeNull();
  });
});
