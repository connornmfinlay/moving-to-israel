import { fireEvent, render, screen } from '@testing-library/react-native';
import { Settings, type SettingsForm } from '../src/components/Settings';
import { Dashboard } from '../src/components/Dashboard';
import type { Profile, ProfileUpdate } from '../src/db/repos';
import { generatePlan } from '../src/plan/generate';
import { saveSettings, syncMilestones } from '../src/plan/persist';

const now = new Date(2026, 0, 1);

const baseProfile: Profile = {
  id: 1,
  name: 'Dana',
  moveDate: '2026-12-01',
  movingFrom: 'London',
  destinationCity: 'Haifa',
  occupation: 'work',
  makingAliyah: true,
  hasPets: false,
  shipping: true,
  household: 'alone',
  budgetTarget: 5000,
  milestoneNotificationIds: ['old-1', 'old-2'],
};

function fakeRepo(initial: Profile) {
  let row = initial;
  const update = jest.fn((id: number, values: ProfileUpdate) => {
    if (id !== row.id) return undefined;
    row = { ...row, ...Object.fromEntries(Object.entries(values).filter(([, v]) => v !== undefined)) };
    return row;
  });
  return { update, get: () => row };
}

function fakeReminders() {
  let n = 0;
  return {
    schedule: jest.fn(async () => `new-${++n}`),
    cancel: jest.fn(async () => {}),
  };
}

describe('saveSettings', () => {
  it('saves profile answers without touching notifications when the date is unchanged', async () => {
    const repo = fakeRepo(baseProfile);
    const reminders = fakeReminders();
    const saved = await saveSettings(repo, reminders, baseProfile, { name: 'Dana L', destinationCity: 'Tel Aviv', moveDate: '2026-12-01' }, now);
    expect(saved).toMatchObject({ name: 'Dana L', destinationCity: 'Tel Aviv', milestoneNotificationIds: ['old-1', 'old-2'] });
    expect(reminders.cancel).not.toHaveBeenCalled();
    expect(reminders.schedule).not.toHaveBeenCalled();
  });

  it('cancels old milestone notifications and stores new ids when the move date changes', async () => {
    const repo = fakeRepo(baseProfile);
    const reminders = fakeReminders();
    const saved = await saveSettings(repo, reminders, baseProfile, { moveDate: '2026-11-01' }, now);
    expect(reminders.cancel.mock.calls).toEqual([['old-1'], ['old-2']]);
    expect(reminders.schedule).toHaveBeenCalled();
    const expected = reminders.schedule.mock.calls.map((_, i) => `new-${i + 1}`);
    expect(saved.moveDate).toBe('2026-11-01');
    expect(saved.milestoneNotificationIds).toEqual(expected);
    expect(repo.get().milestoneNotificationIds).toEqual(expected);
  });
});

describe('syncMilestones', () => {
  it('stores scheduled ids for a fresh profile', async () => {
    const repo = fakeRepo({ ...baseProfile, milestoneNotificationIds: [] });
    const reminders = fakeReminders();
    const saved = await syncMilestones(repo, reminders, repo.get(), now);
    expect(reminders.cancel).not.toHaveBeenCalled();
    expect(saved.milestoneNotificationIds.length).toBeGreaterThan(0);
    expect(repo.get().milestoneNotificationIds).toEqual(saved.milestoneNotificationIds);
  });
});

describe('Settings screen', () => {
  const initial: SettingsForm = { name: 'Dana', moveDate: '2026-12-01', destinationCity: 'Haifa', hasPets: false };

  it('saves edited values', async () => {
    const onSave = jest.fn();
    await render(<Settings initial={initial} onSave={onSave} />);
    await fireEvent.changeText(screen.getByLabelText('Name'), ' Dana L ');
    await fireEvent.changeText(screen.getByLabelText('Destination city'), 'Tel Aviv');
    await fireEvent.press(screen.getByLabelText('Are you bringing pets? Yes'));
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Dana L', moveDate: '2026-12-01', destinationCity: 'Tel Aviv', hasPets: true }),
    );
    expect(screen.getByText('Saved')).toBeTruthy();
  });

  it('shows the partner follow-up only with a partner, and drops it when hidden', async () => {
    const onSave = jest.fn();
    await render(<Settings initial={{ ...initial, household: 'alone' }} onSave={onSave} />);
    const partnerOption = "What's your partner's status? Israeli citizen";
    expect(screen.queryByLabelText(partnerOption)).toBeNull();
    await fireEvent.press(screen.getByLabelText('Who is moving with you? With a partner'));
    await fireEvent.press(screen.getByLabelText(partnerOption));
    await fireEvent.press(screen.getByLabelText('Will you drive in Israel? Yes'));
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onSave).toHaveBeenLastCalledWith(
      expect.objectContaining({ household: 'partner', partnerStatus: 'israeli', willDrive: true }),
    );
    await fireEvent.press(screen.getByLabelText('Who is moving with you? With children'));
    expect(screen.queryByLabelText(partnerOption)).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onSave.mock.lastCall[0]).toMatchObject({ household: 'kids' });
    expect(onSave.mock.lastCall[0].partnerStatus).toBeUndefined();
  });

  const offer = generatePlan({ moveDate: '2026-12-01', destinationCity: 'Haifa', hasPets: true }).slice(0, 3);

  it('offers new plan tasks after saving and adds only the selected ones', async () => {
    const onAddTasks = jest.fn();
    await render(<Settings initial={initial} onSave={jest.fn(async () => offer)} onAddTasks={onAddTasks} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('3 new tasks match your answers')).toBeTruthy();
    await fireEvent(screen.getByLabelText(`Include ${offer[1].title}`), 'valueChange', false);
    await fireEvent.press(screen.getByRole('button', { name: 'Add selected' }));
    expect(onAddTasks).toHaveBeenCalledWith([offer[0], offer[2]]);
    expect(screen.queryByText('3 new tasks match your answers')).toBeNull();
    expect(screen.getByText('Added 2 tasks')).toBeTruthy();
  });

  it('adds nothing when the offer is dismissed', async () => {
    const onAddTasks = jest.fn();
    await render(<Settings initial={initial} onSave={jest.fn(async () => offer)} onAddTasks={onAddTasks} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Not now' }));
    expect(onAddTasks).not.toHaveBeenCalled();
    expect(screen.queryByText('3 new tasks match your answers')).toBeNull();
  });

  it('shows no offer when there are no new tasks', async () => {
    await render(<Settings initial={initial} onSave={jest.fn(async () => [])} onAddTasks={jest.fn()} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(screen.queryByRole('button', { name: 'Add selected' })).toBeNull();
  });

  it('rejects an invalid move date inline', async () => {
    const onSave = jest.fn();
    await render(<Settings initial={initial} onSave={onSave} />);
    await fireEvent.changeText(screen.getByLabelText('Move date'), '2026-02-30');
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('Enter a valid move date as YYYY-MM-DD.')).toBeTruthy();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('turns the daily Hebrew reminder on and off', async () => {
    const onChange = jest.fn(async (next: { enabled: boolean; time: string }) => next);
    await render(<Settings initial={initial} onSave={jest.fn()} onChangeHebrewReminder={onChange} />);
    expect(screen.queryByLabelText('Reminder time')).toBeNull();
    await fireEvent(screen.getByLabelText('Daily Hebrew reminder'), 'valueChange', true);
    expect(onChange).toHaveBeenLastCalledWith({ enabled: true, time: '19:00' });
    expect(screen.getByLabelText('Reminder time').props.value).toBe('19:00');
    await fireEvent(screen.getByLabelText('Daily Hebrew reminder'), 'valueChange', false);
    expect(onChange).toHaveBeenLastCalledWith({ enabled: false, time: '19:00' });
  });

  it('reschedules when the reminder time changes to a valid time', async () => {
    const onChange = jest.fn();
    await render(
      <Settings initial={initial} onSave={jest.fn()} hebrewReminder={{ enabled: true, time: '19:00' }} onChangeHebrewReminder={onChange} />,
    );
    await fireEvent.changeText(screen.getByLabelText('Reminder time'), '7:3');
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText('Enter a time as HH:MM, e.g. 19:00.')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Reminder time'), '07:30');
    expect(onChange).toHaveBeenCalledWith({ enabled: true, time: '07:30' });
  });

  it('switches the reminder back off when it could not be scheduled', async () => {
    const onChange = jest.fn(async (next: { enabled: boolean; time: string }) => ({ ...next, enabled: false }));
    await render(<Settings initial={initial} onSave={jest.fn()} onChangeHebrewReminder={onChange} />);
    await fireEvent(screen.getByLabelText('Daily Hebrew reminder'), 'valueChange', true);
    expect(screen.getByLabelText('Daily Hebrew reminder').props.value).toBe(false);
    expect(screen.getByText('Allow notifications to get a daily reminder.')).toBeTruthy();
  });

  it('is reachable from the dashboard', async () => {
    const onOpenSettings = jest.fn();
    await render(<Dashboard moveDate={null} tasks={[]} onOpenTask={jest.fn()} onOpenSettings={onOpenSettings} now={now} />);
    await fireEvent.press(screen.getByRole('link', { name: 'Settings' }));
    expect(onOpenSettings).toHaveBeenCalled();
  });
});
