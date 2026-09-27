import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { Dashboard } from '../src/components/Dashboard';
import { Timeline, type TimelineTask } from '../src/components/Timeline';

const now = new Date(2027, 1, 10, 12); // 2027-02-10, in the "1 month to go" phase for a 2027-03-01 move
const moveDate = '2027-03-01';

const tasks: TimelineTask[] = [
  { id: 1, title: 'Book movers', deadline: '2027-02-20', done: false },
  { id: 2, title: 'Land', deadline: '2027-03-01', done: false },
  { id: 3, title: 'Sell car', deadline: '2027-02-05', done: true },
  { id: 4, title: 'Buy adapters', deadline: null, done: false },
];

async function setup(moveDateArg: string | null = moveDate) {
  const onOpenTask = jest.fn();
  const onOpenSettings = jest.fn();
  await render(
    <Timeline moveDate={moveDateArg} tasks={tasks} onOpenTask={onOpenTask} onOpenSettings={onOpenSettings} now={now} />,
  );
  return { onOpenTask, onOpenSettings };
}

describe('Timeline', () => {
  it('marks only the current phase and mutes past phases', async () => {
    await setup();
    expect(screen.getAllByText('You are here')).toHaveLength(1);
    expect(within(screen.getByTestId('phase-one-month')).getByText('You are here')).toBeTruthy();
    expect(screen.getByTestId('phase-three-months')).toHaveStyle({ opacity: 0.5 });
    expect(screen.getByTestId('phase-two-weeks')).toHaveStyle({ opacity: 1 });
  });

  it('lists tasks under their phase with counts and date range', async () => {
    const { onOpenTask } = await setup();
    const oneMonth = within(screen.getByTestId('phase-one-month'));
    expect(oneMonth.getByText('Sell car')).toBeTruthy();
    expect(oneMonth.getByText('0 open · 1 done')).toBeTruthy();
    expect(oneMonth.getByText('2027-02-01 – 2027-02-14')).toBeTruthy();
    expect(within(screen.getByTestId('phase-two-weeks')).getByText('Book movers')).toBeTruthy();
    expect(within(screen.getByTestId('phase-moving-day')).getByText('Land')).toBeTruthy();
    expect(within(screen.getByTestId('phase-unscheduled')).getByText('Buy adapters')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: /^Book movers/ }));
    expect(onOpenTask).toHaveBeenCalledWith(1);
  });

  it('shows an empty state linking to settings when there is no move date', async () => {
    const { onOpenSettings } = await setup(null);
    expect(screen.getByText('Set your move date to see your timeline.')).toBeTruthy();
    expect(screen.queryByTestId('phase-now')).toBeNull();
    await fireEvent.press(screen.getByRole('link', { name: 'Go to settings' }));
    expect(onOpenSettings).toHaveBeenCalled();
  });
});

describe('Dashboard timeline link', () => {
  it('opens the timeline', async () => {
    const onOpenTimeline = jest.fn();
    await render(<Dashboard moveDate={moveDate} tasks={[]} onOpenTask={jest.fn()} onOpenTimeline={onOpenTimeline} now={now} />);
    await fireEvent.press(screen.getByRole('link', { name: 'See timeline' }));
    expect(onOpenTimeline).toHaveBeenCalled();
  });
});
