import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useState } from 'react';
import { type SubtaskItem, Subtasks, subtaskProgress } from '../src/components/Subtasks';

function Harness({ initial }: { initial: SubtaskItem[] }) {
  const [items, setItems] = useState(initial);
  return (
    <Subtasks
      subtasks={items}
      onAdd={(title) => setItems((prev) => [...prev, { id: prev.length + 100, title, done: false }])}
      onToggle={(id) => setItems((prev) => prev.map((s) => (s.id === id ? { ...s, done: !s.done } : s)))}
      onDelete={(id) => setItems((prev) => prev.filter((s) => s.id !== id))}
    />
  );
}

describe('subtasks', () => {
  it('adds, toggles and deletes subtasks with n/m progress', async () => {
    await render(<Harness initial={[{ id: 1, title: 'Microchip', done: true }, { id: 2, title: 'Vet certificate', done: false }]} />);
    expect(screen.getByLabelText('Subtask progress').props.children).toBe('1/2');

    await fireEvent.changeText(screen.getByLabelText('New subtask'), '  Book pet space ');
    await fireEvent.press(screen.getByText('Add subtask'));
    expect(screen.getByText('Book pet space')).toBeTruthy();
    expect(screen.getByLabelText('New subtask').props.value).toBe('');
    expect(screen.getByLabelText('Subtask progress').props.children).toBe('1/3');

    await fireEvent.press(screen.getByLabelText('Mark Vet certificate done'));
    expect(screen.getByLabelText('Subtask progress').props.children).toBe('2/3');

    await fireEvent.press(screen.getByLabelText('Delete Microchip'));
    expect(screen.queryByText('Microchip')).toBeNull();
    expect(screen.getByLabelText('Subtask progress').props.children).toBe('1/2');
  });

  it('ignores blank titles', async () => {
    const onAdd = jest.fn();
    await render(<Subtasks subtasks={[]} onAdd={onAdd} onToggle={jest.fn()} onDelete={jest.fn()} />);
    await fireEvent.changeText(screen.getByLabelText('New subtask'), '   ');
    await fireEvent.press(screen.getByText('Add subtask'));
    expect(onAdd).not.toHaveBeenCalled();
    expect(screen.getByText('No subtasks')).toBeTruthy();
    expect(screen.getByText('0/0')).toBeTruthy();
  });
});

describe('subtaskProgress', () => {
  it('counts done over total', () => {
    expect(subtaskProgress([])).toBe('0/0');
    expect(subtaskProgress([{ id: 1, title: 'a', done: true }, { id: 2, title: 'b', done: false }])).toBe('1/2');
  });
});

describe('task detail route subtask toggle', () => {
  const mockSubtasks = [{ id: 1, taskId: 7, title: 'Microchip', done: false }];
  const mockToggleDone = jest.fn((id: number) => {
    const row = mockSubtasks.find((s) => s.id === id);
    if (row) row.done = !row.done;
    return row;
  });

  beforeAll(() => {
    jest.doMock('expo-router', () => ({
      useRouter: () => ({ back: jest.fn() }),
      useLocalSearchParams: () => ({ id: '7' }),
    }));
    jest.doMock('../src/db/client', () => ({ getDatabase: () => Promise.resolve({}) }));
    jest.doMock('../src/db/repos', () => ({
      createTaskRepository: () => ({
        list: () => [{ id: 7, title: 'Pet move', category: 'pets', deadline: null, notes: null, links: [], done: false, reminderAt: null, reminderNotificationId: null }],
      }),
      createSubtaskRepository: () => ({
        listByTaskId: () => mockSubtasks.map((s) => ({ ...s })),
        toggleDone: mockToggleDone,
      }),
    }));
    jest.doMock('../src/notifications', () => ({ reminders: {} }));
  });

  it('flips twice on a rapid double tap', async () => {
    const Screen = jest.requireActual<{ default: () => JSX.Element }>('../app/tasks/[id]').default;
    await render(<Screen />);
    const box = await screen.findByRole('checkbox', { name: 'Mark Microchip done' });
    await fireEvent.press(box);
    await fireEvent.press(box);
    await waitFor(() => expect(mockToggleDone).toHaveBeenCalledTimes(2));
    expect(mockSubtasks[0].done).toBe(false);
  });
});
