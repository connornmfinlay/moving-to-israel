import { fireEvent, render, screen } from '@testing-library/react-native';
import { Countdown } from '../src/components/Countdown';
import { Dashboard } from '../src/components/Dashboard';
import { ProgressRing, ringGeometry } from '../src/components/ProgressRing';

const now = new Date(2027, 0, 1, 12);
let nextId = 1;
const task = (done: boolean) => ({ id: nextId++, title: `Task ${nextId}`, deadline: null, done });
const noop = () => {};

describe('home dashboard', () => {
  it('shows days until the move and percent ready', async () => {
    await render(<Dashboard moveDate="2027-01-31" tasks={[task(true), task(false), task(false), task(true)]} now={now} onOpenTask={noop} />);
    expect(screen.getByText('30')).toBeTruthy();
    expect(screen.getByText('days until your move')).toBeTruthy();
    expect(screen.getByText('50%')).toBeTruthy();
    expect(screen.getByText('2 of 4 tasks done')).toBeTruthy();
  });

  it('greets by name only when one is set', async () => {
    await render(<Dashboard name="Dana" moveDate={null} tasks={[]} now={now} onOpenTask={noop} />);
    expect(screen.getByText('Shalom, Dana!')).toBeTruthy();
    await render(<Dashboard name="" moveDate={null} tasks={[]} now={now} onOpenTask={noop} />);
    expect(screen.queryByText(/Shalom/)).toBeNull();
  });

  it('renders sensibly with zero tasks and no move date', async () => {
    await render(<Dashboard moveDate={null} tasks={[]} now={now} onOpenTask={noop} />);
    expect(screen.getByText('0%')).toBeTruthy();
    expect(screen.getByText('No tasks yet')).toBeTruthy();
    expect(screen.getByText('Set your moving date')).toBeTruthy();
  });

  it('shows the phrase of the day card linking to Hebrew', async () => {
    const onOpenHebrew = jest.fn();
    const phrase = { id: 'x', hebrew: 'שלום', transliteration: 'shalom', english: 'Hello' };
    await render(<Dashboard moveDate={null} tasks={[]} now={now} onOpenTask={noop} phraseOfTheDay={phrase} onOpenHebrew={onOpenHebrew} />);
    expect(screen.getByText('Phrase of the day')).toBeTruthy();
    expect(screen.getByText('שלום')).toBeTruthy();
    expect(screen.getByText('shalom')).toBeTruthy();
    expect(screen.getByText('Hello')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Phrase of the day: Hello'));
    expect(onOpenHebrew).toHaveBeenCalled();
  });

  it('shows Hebrew streak and reviews due with a Practise button', async () => {
    const onPractise = jest.fn();
    const phrase = { id: 'x', hebrew: 'שלום', transliteration: 'shalom', english: 'Hello' };
    await render(
      <Dashboard moveDate={null} tasks={[]} now={now} onOpenTask={noop} phraseOfTheDay={phrase}
        hebrewStreak={5} reviewsDue={3} onPractise={onPractise} />,
    );
    expect(screen.getByLabelText('5 day streak')).toBeTruthy();
    expect(screen.getByText('3 reviews due')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Practise' }));
    expect(onPractise).toHaveBeenCalled();
  });

  it('labels moving day and past moves', async () => {
    await render(<Countdown days={0} />);
    expect(screen.getByText('Today')).toBeTruthy();
    await render(<Countdown days={-3} />);
    expect(screen.getByText('days since your move')).toBeTruthy();
  });

  it('clamps the ring and sizes the arc proportional to percent', async () => {
    await render(<ProgressRing percent={150} />);
    expect(screen.getByText('100%')).toBeTruthy();
    const circumference = 2 * Math.PI * 45;
    expect(ringGeometry(25, 100, 10).dashOffset).toBeCloseTo(circumference * 0.75);
    expect(ringGeometry(-5, 100, 10)).toMatchObject({ clamped: 0, dashOffset: circumference });
    expect(ringGeometry(Number.NaN, 100, 10).clamped).toBe(0);
    expect(ringGeometry(100, 100, 10).dashOffset).toBeCloseTo(0);
  });
});
