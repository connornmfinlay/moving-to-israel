import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { Dashboard } from '../src/components/Dashboard';

const now = new Date(2027, 0, 1, 12);
const task = (id: number, title: string, deadline: string | null, done = false) => ({ id, title, deadline, done });

const tasks = [
  task(1, 'Book flights', '2027-02-10'),
  task(2, 'Renew passport', '2026-12-28'),
  task(3, 'Ship boxes', '2027-01-05'),
  task(4, 'Open bank account', null),
  task(5, 'Get apostille', '2027-01-03', true),
  task(6, 'Cancel lease', '2027-01-07'),
];

function section(title: string) {
  const header = screen.getByRole('header', { name: title });
  return within(header.parent as never);
}

describe('dashboard task lists', () => {
  it('shows the 3 most urgent open tasks in Next up', async () => {
    await render(<Dashboard moveDate="2027-03-01" tasks={tasks} now={now} onOpenTask={() => {}} />);
    const titles = section('Next up')
      .getAllByRole('button')
      .map((row) => row.props.accessibilityLabel.split(',')[0]);
    expect(titles).toEqual(['Renew passport', 'Ship boxes', 'Cancel lease']);
  });

  it('lists open tasks due within 7 days in This week', async () => {
    await render(<Dashboard moveDate="2027-03-01" tasks={tasks} now={now} onOpenTask={() => {}} />);
    const week = section('This week');
    expect(week.getByText('Renew passport')).toBeTruthy();
    expect(week.getByText('4d overdue')).toBeTruthy();
    expect(week.getByText('Ship boxes')).toBeTruthy();
    expect(week.getByText('Cancel lease')).toBeTruthy();
    expect(week.queryByText('Book flights')).toBeNull();
    expect(week.queryByText('Get apostille')).toBeNull();
    expect(week.queryByText('Open bank account')).toBeNull();
  });

  it('opens the task detail when a row is tapped', async () => {
    const onOpenTask = jest.fn();
    await render(<Dashboard moveDate="2027-03-01" tasks={tasks} now={now} onOpenTask={onOpenTask} />);
    await fireEvent.press(section('Next up').getByText('Ship boxes'));
    expect(onOpenTask).toHaveBeenCalledWith(3);
  });

  it('shows empty states when nothing is open', async () => {
    await render(<Dashboard moveDate={null} tasks={[task(1, 'Done', '2027-01-02', true)]} now={now} onOpenTask={() => {}} />);
    expect(screen.getByText('All caught up')).toBeTruthy();
    expect(screen.getByText('Nothing due this week')).toBeTruthy();
  });
});
