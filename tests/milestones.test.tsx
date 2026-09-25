import { render, screen } from '@testing-library/react-native';
import { Dashboard } from '../src/components/Dashboard';
import { milestoneNotifyAt, milestonesFor } from '../src/logic/milestones';
import { scheduleMilestones } from '../src/plan/persist';

const now = new Date(2027, 0, 1, 12);

describe('milestonesFor', () => {
  it('computes the five milestones from the move date', () => {
    expect(milestonesFor('2027-05-15', now).map(({ key, date }) => [key, date])).toEqual([
      ['three-months', '2027-02-15'],
      ['one-month', '2027-04-15'],
      ['one-week', '2027-05-08'],
      ['moving-day', '2027-05-15'],
      ['first-month', '2027-06-15'],
    ]);
  });

  it('clamps month arithmetic to the end of shorter months and crosses years', () => {
    const dates = milestonesFor('2027-05-31', now).map((m) => m.date);
    expect(dates).toEqual(['2027-02-28', '2027-04-30', '2027-05-24', '2027-05-31', '2027-06-30']);
    expect(milestonesFor('2027-01-03', now).map((m) => m.date)).toEqual([
      '2026-10-03', '2026-12-03', '2026-12-27', '2027-01-03', '2027-02-03',
    ]);
  });

  it('marks milestones done once their day arrives', () => {
    const states = milestonesFor('2027-01-08', now).map((m) => m.state);
    expect(states).toEqual(['done', 'done', 'done', 'upcoming', 'upcoming']);
    expect(milestonesFor('2027-01-01', now).find((m) => m.key === 'moving-day')?.state).toBe('done');
  });

  it('returns nothing for a missing or invalid date', () => {
    expect(milestonesFor(null, now)).toEqual([]);
    expect(milestonesFor('2027-13-01', now)).toEqual([]);
    expect(milestonesFor('soon', now)).toEqual([]);
  });

  it('notifies at 9:00 local time on the milestone date', () => {
    expect(new Date(milestoneNotifyAt({ date: '2027-03-04' }))).toEqual(new Date(2027, 2, 4, 9, 0));
  });
});

describe('scheduleMilestones', () => {
  it('schedules one notification per future milestone only', async () => {
    const schedule = jest.fn().mockResolvedValueOnce('a').mockResolvedValueOnce(null).mockResolvedValue('c');
    const ids = await scheduleMilestones({ schedule }, '2027-01-08', now);
    expect(schedule).toHaveBeenCalledTimes(2);
    expect(schedule.mock.calls.map(([r]) => r.title)).toEqual(['Moving day', 'First month in Israel']);
    expect(schedule.mock.calls[0][0]).toMatchObject({ heading: 'Move milestone', at: milestoneNotifyAt({ date: '2027-01-08' }) });
    expect(ids).toEqual(['a']);
  });

  it('schedules nothing without a move date', async () => {
    const schedule = jest.fn();
    expect(await scheduleMilestones({ schedule }, null, now)).toEqual([]);
    expect(schedule).not.toHaveBeenCalled();
  });
});

describe('dashboard milestones', () => {
  it('shows milestones with done and upcoming state', async () => {
    await render(<Dashboard moveDate="2027-01-08" tasks={[]} now={now} onOpenTask={() => {}} />);
    expect(screen.getByText('Milestones')).toBeTruthy();
    expect(screen.getByLabelText('1 week to go, 2027-01-01, done')).toBeTruthy();
    expect(screen.getByLabelText('Moving day, 2027-01-08, upcoming')).toBeTruthy();
  });

  it('hides the section without a move date', async () => {
    await render(<Dashboard moveDate={null} tasks={[]} now={now} onOpenTask={() => {}} />);
    expect(screen.queryByText('Milestones')).toBeNull();
  });
});
