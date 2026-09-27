import {
  type NotificationsApi, REMINDER_CHANNEL_ID, type SetupApi, configureNotifications, createReminders, hebrewReminderBody,
  parseTime, syncHebrewReminder,
} from '../src/notifications';

const now = new Date('2026-09-25T10:00:00Z');
const future = '2026-10-01T09:00:00.000Z';

function mockApi(permission: { granted: boolean; canAskAgain: boolean }, requestGrants = true) {
  return {
    getPermissionsAsync: jest.fn().mockResolvedValue(permission),
    requestPermissionsAsync: jest.fn().mockResolvedValue({ granted: requestGrants, canAskAgain: true }),
    scheduleNotificationAsync: jest.fn().mockResolvedValue('notif-1'),
    cancelScheduledNotificationAsync: jest.fn().mockResolvedValue(undefined),
  } satisfies Record<keyof NotificationsApi, jest.Mock>;
}

const asApi = (api: ReturnType<typeof mockApi>) => api as unknown as NotificationsApi;

describe('reminders', () => {
  it('schedules without prompting when permission is already granted', async () => {
    const api = mockApi({ granted: true, canAskAgain: true });
    const id = await createReminders(asApi(api), () => now).schedule({ title: 'Renew passport', at: future });
    expect(id).toBe('notif-1');
    expect(api.requestPermissionsAsync).not.toHaveBeenCalled();
    const request = api.scheduleNotificationAsync.mock.calls[0][0];
    expect(request.content.body).toBe('Renew passport');
    expect(request.trigger.date).toEqual(new Date(future));
    expect(request.trigger.channelId).toBe(REMINDER_CHANNEL_ID);
  });

  it('requests permission lazily on first schedule', async () => {
    const api = mockApi({ granted: false, canAskAgain: true });
    const reminders = createReminders(asApi(api), () => now);
    expect(api.getPermissionsAsync).not.toHaveBeenCalled();
    expect(await reminders.schedule({ title: 'T', at: future })).toBe('notif-1');
    expect(api.requestPermissionsAsync).toHaveBeenCalledTimes(1);
  });

  it('returns null when permission is denied', async () => {
    const denied = mockApi({ granted: false, canAskAgain: true }, false);
    expect(await createReminders(asApi(denied), () => now).schedule({ title: 'T', at: future })).toBeNull();
    expect(denied.scheduleNotificationAsync).not.toHaveBeenCalled();

    const blocked = mockApi({ granted: false, canAskAgain: false });
    expect(await createReminders(asApi(blocked), () => now).schedule({ title: 'T', at: future })).toBeNull();
    expect(blocked.requestPermissionsAsync).not.toHaveBeenCalled();
  });

  it('does not schedule reminders in the past or invalid times', async () => {
    const api = mockApi({ granted: true, canAskAgain: true });
    const reminders = createReminders(asApi(api), () => now);
    expect(await reminders.schedule({ title: 'T', at: '2026-09-24T09:00:00.000Z' })).toBeNull();
    expect(await reminders.schedule({ title: 'T', at: 'nope' })).toBeNull();
    expect(api.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('cancels a stored notification id and ignores null', async () => {
    const api = mockApi({ granted: true, canAskAgain: true });
    const reminders = createReminders(asApi(api), () => now);
    await reminders.cancel(null);
    expect(api.cancelScheduledNotificationAsync).not.toHaveBeenCalled();
    await reminders.cancel('notif-9');
    expect(api.cancelScheduledNotificationAsync).toHaveBeenCalledWith('notif-9');
  });

  it('replace cancels the previous notification then schedules the new one', async () => {
    const api = mockApi({ granted: true, canAskAgain: true });
    const reminders = createReminders(asApi(api), () => now);
    expect(await reminders.replace('old', { title: 'T', at: future })).toBe('notif-1');
    expect(api.cancelScheduledNotificationAsync).toHaveBeenCalledWith('old');
    expect(await reminders.replace('notif-1', null)).toBeNull();
    expect(api.cancelScheduledNotificationAsync).toHaveBeenLastCalledWith('notif-1');
    expect(api.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
  });
});

describe('configureNotifications', () => {
  function setupApi() {
    return { setNotificationHandler: jest.fn(), setNotificationChannelAsync: jest.fn().mockResolvedValue(null) };
  }

  it('shows notifications in the foreground and creates the Android channel', async () => {
    const api = setupApi();
    await configureNotifications(api as unknown as SetupApi, 'android');
    const behavior = await api.setNotificationHandler.mock.calls[0][0].handleNotification();
    expect(behavior).toEqual(expect.objectContaining({ shouldShowBanner: true, shouldShowList: true }));
    expect(api.setNotificationChannelAsync).toHaveBeenCalledWith(REMINDER_CHANNEL_ID, expect.objectContaining({ name: 'Task reminders' }));
  });

  it('skips the channel on iOS', async () => {
    const api = setupApi();
    await configureNotifications(api as unknown as SetupApi, 'ios');
    expect(api.setNotificationHandler).toHaveBeenCalledTimes(1);
    expect(api.setNotificationChannelAsync).not.toHaveBeenCalled();
  });
});

describe('daily Hebrew reminder', () => {
  function fakeDaily() {
    return { scheduleDaily: jest.fn(async () => 'daily-1'), cancel: jest.fn(async () => {}) };
  }

  it('schedules a daily repeating notification at the given time', async () => {
    const api = mockApi({ granted: true, canAskAgain: true });
    const id = await createReminders(asApi(api), () => now).scheduleDaily({ hour: 19, minute: 5, heading: 'H', body: 'B' });
    expect(id).toBe('notif-1');
    const request = api.scheduleNotificationAsync.mock.calls[0][0];
    expect(request.trigger).toMatchObject({ type: 'daily', hour: 19, minute: 5, channelId: REMINDER_CHANNEL_ID });
  });

  it('turning on schedules with the due count, turning off cancels', async () => {
    const api = fakeDaily();
    expect(await syncHebrewReminder(api, null, { enabled: true, time: '19:00' }, 4)).toBe('daily-1');
    expect(api.scheduleDaily).toHaveBeenCalledWith({
      hour: 19, minute: 0, heading: 'Hebrew practice', body: 'Keep your streak going — 4 reviews waiting',
    });
    expect(await syncHebrewReminder(api, 'daily-1', { enabled: false, time: '19:00' }, 4)).toBeNull();
    expect(api.cancel).toHaveBeenLastCalledWith('daily-1');
    expect(api.scheduleDaily).toHaveBeenCalledTimes(1);
  });

  it('changing the time cancels and reschedules', async () => {
    const api = fakeDaily();
    await syncHebrewReminder(api, 'old', { enabled: true, time: '07:30' }, 0);
    expect(api.cancel).toHaveBeenCalledWith('old');
    expect(api.scheduleDaily).toHaveBeenCalledWith(expect.objectContaining({ hour: 7, minute: 30, body: hebrewReminderBody(0) }));
  });

  it('parses only valid 24-hour times', () => {
    expect(parseTime('09:45')).toEqual({ hour: 9, minute: 45 });
    expect(parseTime('24:00')).toBeNull();
    expect(parseTime('7:3')).toBeNull();
  });
});
