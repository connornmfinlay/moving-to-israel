import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { TaskList, type TaskListTask, categoryLabel, groupByCategory } from '../src/components/TaskList';

const now = new Date(2027, 0, 1, 12);
const task = (id: number, title: string, category: string, deadline: string | null, done = false): TaskListTask => ({
  id, title, category, deadline, done,
});

const tasks = [
  task(1, 'Find flat', 'housing', '2027-02-01'),
  task(2, 'Renew passport', 'immigration', '2026-12-20'),
  task(3, 'Open bank account', 'money', null, true),
  task(4, 'Book movers', 'housing', '2026-12-30', true),
];

function Harness({ initial, onOpenTask = () => {} }: { initial: TaskListTask[]; onOpenTask?: (id: number) => void }) {
  const [list, setList] = useState(initial);
  return (
    <TaskList
      tasks={list}
      now={now}
      onOpenTask={onOpenTask}
      onToggleDone={(id) => setList((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))}
    />
  );
}

describe('tasks screen', () => {
  it('renders a section per category in plan order', async () => {
    await render(<Harness initial={tasks} />);
    const headers = screen.getAllByRole('header').map((h) => h.props.children);
    expect(headers).toEqual(['Immigration', 'Housing', 'Money']);
    const housing = within(screen.getByRole('header', { name: 'Housing' }).parent as never);
    expect(housing.getByText('Find flat')).toBeTruthy();
    expect(housing.getByText('Book movers')).toBeTruthy();
    expect(housing.queryByText('Renew passport')).toBeNull();
  });

  it('updates % ready when a task is toggled', async () => {
    await render(<Harness initial={tasks} />);
    expect(screen.getByText('50% ready')).toBeTruthy();
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Mark Find flat done' }));
    expect(screen.getByText('75% ready')).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: 'Mark Find flat not done' }).props.accessibilityState.checked).toBe(true);
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Mark Book movers not done' }));
    expect(screen.getByText('50% ready')).toBeTruthy();
  });

  it('highlights open overdue tasks only', async () => {
    await render(<Harness initial={tasks} />);
    const bg = (id: number) => StyleSheet.flatten(screen.getByTestId(`task-${id}`).props.style).backgroundColor;
    expect(bg(2)).toBe('#fee2e2');
    expect(bg(4)).toBeUndefined();
    expect(bg(1)).toBeUndefined();
  });

  it('opens the task detail when a title is tapped', async () => {
    const onOpenTask = jest.fn();
    await render(<Harness initial={tasks} onOpenTask={onOpenTask} />);
    await fireEvent.press(screen.getByText('Renew passport'));
    expect(onOpenTask).toHaveBeenCalledWith(2);
  });

  it('shows an empty state', async () => {
    await render(<Harness initial={[]} />);
    expect(screen.getByText('No tasks yet')).toBeTruthy();
    expect(screen.getByText('0% ready')).toBeTruthy();
  });
});

describe('groupByCategory', () => {
  it('puts unknown categories last, alphabetically', () => {
    const groups = groupByCategory([
      task(1, 'a', 'zeta', null),
      task(2, 'b', 'alpha', null),
      task(3, 'c', 'after-arrival', null),
      task(4, 'd', 'immigration', null),
    ]).map(([c]) => c);
    expect(groups).toEqual(['immigration', 'after-arrival', 'alpha', 'zeta']);
    expect(categoryLabel('home-admin')).toBe('Home admin');
  });
});
