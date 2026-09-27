import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { useState } from 'react';
import { LIFE_CATEGORIES, LifeList, type LifeItem } from '../src/components/LifeList';

function Harness({ initial = [] }: { initial?: LifeItem[] }) {
  const [items, setItems] = useState(initial);
  return (
    <LifeList
      items={items}
      onAdd={(item) => setItems((prev) => [...prev, { ...item, id: prev.length + 1, done: false }])}
      onToggleDone={(id) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, done: !i.done } : i)))}
      onPickPhoto={() => {}}
      onRemovePhoto={() => {}}
    />
  );
}

describe('my new life bucket list', () => {
  it('offers every category', async () => {
    await render(<Harness />);
    expect(LIFE_CATEGORIES).toHaveLength(9);
    for (const name of ['Places', 'Restaurants', 'Neighbourhoods', 'Hikes', 'Beaches', 'People', 'Activities', 'Events', 'Wishes']) {
      expect(screen.getByRole('button', { name })).toBeTruthy();
    }
  });

  it('adds an item with the chosen category', async () => {
    await render(<Harness />);
    await fireEvent.changeText(screen.getByLabelText('New item'), '  Masada sunrise ');
    await fireEvent.press(screen.getByRole('button', { name: 'Hikes' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Add' }));
    const row = within(screen.getByTestId('life-1'));
    expect(row.getByText('Masada sunrise')).toBeTruthy();
    expect(row.getByText('Hikes')).toBeTruthy();
    expect(screen.getByLabelText('New item').props.value).toBe('');
  });

  it('ignores blank titles', async () => {
    await render(<Harness />);
    await fireEvent.changeText(screen.getByLabelText('New item'), '   ');
    await fireEvent.press(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByText('No items yet')).toBeTruthy();
  });

  it('toggles done and the excited view lists only open items', async () => {
    await render(
      <Harness
        initial={[
          { id: 1, title: 'Tel Aviv beach', category: 'beaches', done: false },
          { id: 2, title: 'Hummus at Abu Hassan', category: 'restaurants', done: false },
        ]}
      />,
    );
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Mark Tel Aviv beach done' }));
    expect(screen.getByRole('checkbox', { name: 'Mark Tel Aviv beach not done' }).props.accessibilityState.checked).toBe(true);

    await fireEvent.press(screen.getByRole('button', { name: "Things I'm excited about" }));
    expect(screen.queryByText('Tel Aviv beach')).toBeNull();
    expect(screen.getByText('Hummus at Abu Hassan')).toBeTruthy();

    await fireEvent.press(screen.getByRole('checkbox', { name: 'Mark Hummus at Abu Hassan done' }));
    expect(screen.getByText('Nothing open right now')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'All' }));
    expect(screen.getByText('Tel Aviv beach')).toBeTruthy();
  });
});
