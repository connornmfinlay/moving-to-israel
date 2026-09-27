import { fireEvent, render, screen, waitFor, within } from '@testing-library/react-native';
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

type RouteTask = TaskListTask & { reminderNotificationId: string | null; reminderAt?: string | null };

describe('tasks route reminders', () => {
  const mockCancel = jest.fn().mockResolvedValue(undefined);
  const mockReplace = jest.fn().mockResolvedValue('notif-2');
  const mockRepo = {
    rows: [] as RouteTask[],
    list: jest.fn(() => mockRepo.rows.map((row) => ({ ...row }))),
    toggleDone: jest.fn((id: number) => {
      const row = mockRepo.rows.find((t) => t.id === id);
      if (row) row.done = !row.done;
      return row;
    }),
    update: jest.fn(),
  };

  beforeAll(() => {
    jest.doMock('expo-router', () => ({
      useRouter: () => ({ push: jest.fn() }),
      useFocusEffect: (effect: () => void) => jest.requireActual('react').useEffect(effect, [effect]),
    }));
    jest.doMock('../src/db/client', () => ({ getDatabase: () => Promise.resolve({}) }));
    jest.doMock('../src/db/repos', () => ({ createTaskRepository: () => mockRepo }));
    jest.doMock('../src/notifications', () => ({ reminders: { cancel: mockCancel, replace: mockReplace } }));
  });

  it('cancels the stored notification when a task is marked done', async () => {
    mockRepo.rows = [{ id: 1, title: 'Find flat', category: 'housing', deadline: null, done: false, reminderNotificationId: 'notif-1' }];
    const Tasks = jest.requireActual<{ default: () => JSX.Element }>('../app/tasks/index').default;
    await render(<Tasks />);
    await fireEvent.press(await screen.findByRole('checkbox', { name: 'Mark Find flat done' }));
    await waitFor(() => expect(mockRepo.update).toHaveBeenCalledWith(1, { reminderNotificationId: null }));
    expect(mockCancel).toHaveBeenCalledWith('notif-1');
  });

  it('reschedules the reminder and stores the new id when a task is marked not done', async () => {
    const reminderAt = '2099-01-02T08:15:00.000Z';
    mockRepo.update.mockClear();
    mockRepo.rows = [
      { id: 1, title: 'Find flat', category: 'housing', deadline: null, done: true, reminderAt, reminderNotificationId: null },
    ];
    const Tasks = jest.requireActual<{ default: () => JSX.Element }>('../app/tasks/index').default;
    await render(<Tasks />);
    await fireEvent.press(await screen.findByRole('checkbox', { name: 'Mark Find flat not done' }));
    await waitFor(() => expect(mockRepo.update).toHaveBeenCalledWith(1, { reminderNotificationId: 'notif-2' }));
    expect(mockReplace).toHaveBeenCalledWith(null, { title: 'Find flat', at: reminderAt });
  });

  it('cancels a late reschedule when the task was marked done again meanwhile', async () => {
    const reminderAt = '2099-01-02T08:15:00.000Z';
    mockRepo.update.mockClear();
    mockCancel.mockClear();
    mockReplace.mockClear();
    let resolveReplace: (id: string) => void = () => {};
    mockReplace.mockImplementationOnce(() => new Promise<string>((resolve) => { resolveReplace = resolve; }));
    mockRepo.rows = [
      { id: 1, title: 'Find flat', category: 'housing', deadline: null, done: true, reminderAt, reminderNotificationId: null },
    ];
    const Tasks = jest.requireActual<{ default: () => JSX.Element }>('../app/tasks/index').default;
    await render(<Tasks />);
    await fireEvent.press(await screen.findByRole('checkbox', { name: 'Mark Find flat not done' }));
    await waitFor(() => expect(mockReplace).toHaveBeenCalledTimes(1));
    await fireEvent.press(await screen.findByRole('checkbox', { name: 'Mark Find flat done' }));
    await waitFor(() => expect(mockRepo.rows[0].done).toBe(true));
    resolveReplace('notif-3');
    await waitFor(() => expect(mockCancel).toHaveBeenCalledWith('notif-3'));
    expect(mockRepo.update).not.toHaveBeenCalledWith(1, { reminderNotificationId: 'notif-3' });
  });
});
