import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { useState } from 'react';
import { Journal, type JournalRow } from '../src/components/Journal';

const NOW = new Date(2027, 2, 5);

function Harness({ initial = [], moveDate = null }: { initial?: JournalRow[]; moveDate?: string | null }) {
  const [entries, setEntries] = useState(initial);
  return (
    <Journal
      entries={entries}
      moveDate={moveDate}
      now={NOW}
      onAdd={(entry) => setEntries((prev) => [...prev, { ...entry, id: prev.length + 1 }])}
      onDelete={(id) => setEntries((prev) => prev.filter((e) => e.id !== id))}
    />
  );
}

const entry = (id: number, date: string, title: string): JournalRow => ({ id, date, title, body: null });

describe('journal screen', () => {
  it('defaults the date to today and adds an entry via a prompt chip', async () => {
    await render(<Harness />);
    expect(screen.getByLabelText('Entry date').props.value).toBe('2027-03-05');
    await fireEvent.press(screen.getByText('Got my flight'));
    expect(screen.getByLabelText('Entry title').props.value).toBe('Got my flight');
    await fireEvent.changeText(screen.getByLabelText('Entry notes'), '  Tel Aviv, one way  ');
    await fireEvent.press(screen.getByLabelText('Add entry'));
    const list = within(screen.getByTestId('journal-entries'));
    expect(list.getByText('Got my flight')).toBeTruthy();
    expect(list.getByText('Tel Aviv, one way')).toBeTruthy();
    expect(screen.getByLabelText('Entry title').props.value).toBe('');
  });

  it('shows an error for an invalid date and does not add', async () => {
    await render(<Harness />);
    await fireEvent.changeText(screen.getByLabelText('Entry date'), '2027-02-30');
    await fireEvent.changeText(screen.getByLabelText('Entry title'), 'Landed');
    await fireEvent.press(screen.getByLabelText('Add entry'));
    expect(screen.getByRole('alert')).toHaveTextContent('Date must be a valid YYYY-MM-DD date');
    expect(screen.queryByTestId('journal-entries')).toBeNull();
  });

  it('lists entries newest first and deletes one', async () => {
    await render(<Harness initial={[entry(1, '2027-01-10', 'Older'), entry(2, '2027-02-10', 'Newer')]} />);
    const titles = within(screen.getByTestId('journal-entries')).getAllByText(/Older|Newer/).map((n) => n.props.children);
    expect(titles).toEqual(['Newer', 'Older']);
    await fireEvent.press(screen.getByLabelText('Delete Older'));
    expect(screen.queryByText('Older')).toBeNull();
    expect(screen.getByText('Newer')).toBeTruthy();
  });

  it('story view shows month headers and relative labels', async () => {
    await render(
      <Harness
        moveDate="2027-03-01"
        initial={[entry(1, '2027-03-02', 'Landed'), entry(2, '2027-02-27', 'Said goodbye'), entry(3, '2027-03-01', 'Flew')]}
      />,
    );
    await fireEvent.press(screen.getByText('Your move to Israel'));
    const story = within(screen.getByTestId('journal-story'));
    expect(story.getAllByRole('header').map((h) => h.props.children)).toEqual(['February 2027', 'March 2027']);
    expect(story.getByText('2027-02-27 · 2 days before the move')).toBeTruthy();
    expect(story.getByText('2027-03-01 · Moving day')).toBeTruthy();
    expect(story.getByText('2027-03-02 · 1 day in Israel')).toBeTruthy();
    expect(story.queryByLabelText('Delete Landed')).toBeNull();
  });
});
