import { fireEvent, render, screen } from '@testing-library/react-native';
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
