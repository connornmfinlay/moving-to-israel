import { fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { type AdventureItem, Adventures } from '../src/components/Adventures';
import { Dashboard } from '../src/components/Dashboard';

const now = new Date(2027, 0, 1, 12);
const noop = () => {};
const adventures: AdventureItem[] = [
  { id: 1, title: 'Walk the Old City of Jerusalem', done: true },
  { id: 2, title: 'Find a favourite local cafe', done: false },
  { id: 3, title: 'Learn 100 Hebrew words', done: false },
  { id: 4, title: 'Have your first beach day', done: false },
  { id: 5, title: 'Hike in the north', done: false },
];
const tasks = [
  { id: 10, title: 'Get an Israeli SIM card', deadline: null, done: false, category: 'after-arrival' },
  { id: 11, title: 'Open an Israeli bank account', deadline: null, done: true, category: 'after-arrival' },
  { id: 12, title: 'Book movers', deadline: null, done: false, category: 'logistics' },
];

describe('Settling In dashboard', () => {
  it('is unchanged before the move', async () => {
    await render(<Dashboard moveDate="2027-01-31" tasks={tasks} adventures={adventures} now={now} onOpenTask={noop} />);
    expect(screen.getByText('days until your move')).toBeTruthy();
    expect(screen.queryByText(/^Day \d+$/)).toBeNull();
    expect(screen.queryByText(/adventures completed/)).toBeNull();
    expect(screen.queryByText('Practical setup')).toBeNull();
    expect(screen.queryByText('Next adventures')).toBeNull();
  });

  it('shows Day N, adventure count, practical setup and next adventures after arrival', async () => {
    const onOpenAdventures = jest.fn();
    await render(
      <Dashboard
        moveDate="2026-12-30"
        tasks={tasks}
        adventures={adventures}
        onOpenAdventures={onOpenAdventures}
        now={now}
        onOpenTask={noop}
      />,
    );
    expect(screen.getByText('Day 3')).toBeTruthy();
    expect(screen.getByText('1/5 adventures completed')).toBeTruthy();
    expect(screen.queryByText('days since your move')).toBeNull();
    expect(screen.getByText('Practical setup')).toBeTruthy();
    expect(screen.getAllByText('Get an Israeli SIM card').length).toBeGreaterThan(0);
    expect(screen.queryByText('Open an Israeli bank account')).toBeNull();
    expect(screen.getByText('Next adventures')).toBeTruthy();
    expect(screen.getByText('○ Find a favourite local cafe')).toBeTruthy();
    expect(screen.getByText('○ Have your first beach day')).toBeTruthy();
    expect(screen.queryByText('○ Hike in the north')).toBeNull();
    expect(screen.queryByText('○ Walk the Old City of Jerusalem')).toBeNull();
    await fireEvent.press(screen.getByText('○ Find a favourite local cafe'));
    expect(onOpenAdventures).toHaveBeenCalled();
  });

  it('shows a completion summary after day 100', async () => {
    await render(<Dashboard moveDate="2026-06-01" tasks={tasks} adventures={adventures} now={now} onOpenTask={noop} />);
    expect(screen.getByText('First 100 days complete')).toBeTruthy();
    expect(screen.getByText('1/5 adventures completed')).toBeTruthy();
    expect(screen.queryByText('Practical setup')).toBeNull();
  });
});

function Harness() {
  const [items, setItems] = useState(adventures);
  return (
    <Adventures
      adventures={items}
      onToggle={(id) => setItems((prev) => prev.map((a) => (a.id === id ? { ...a, done: !a.done } : a)))}
    />
  );
}

describe('Adventures screen', () => {
  it('lists adventures with a count header and toggles done', async () => {
    await render(<Harness />);
    expect(screen.getByText('1/5 adventures completed')).toBeTruthy();
    const cafe = screen.getByLabelText('Find a favourite local cafe');
    expect(cafe.props.accessibilityState).toMatchObject({ checked: false });
    await fireEvent.press(cafe);
    expect(screen.getByText('2/5 adventures completed')).toBeTruthy();
    expect(screen.getByLabelText('Find a favourite local cafe').props.accessibilityState).toMatchObject({ checked: true });
    await fireEvent.press(screen.getByLabelText('Walk the Old City of Jerusalem'));
    expect(screen.getByText('1/5 adventures completed')).toBeTruthy();
  });
});
