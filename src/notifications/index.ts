import * as Notifications from 'expo-notifications';
// Named: eslint's import/namespace can't see SDK 58's enums through the namespace import.
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

/** Android notification channel used for task reminders (also the app.json default channel). */
export const REMINDER_CHANNEL_ID = 'reminders';

export type NotificationsApi = Pick<
  typeof Notifications,
  | 'getPermissionsAsync'
  | 'requestPermissionsAsync'
  | 'scheduleNotificationAsync'
  | 'cancelScheduledNotificationAsync'
>;

export type Reminder = {
  title: string;
  /** UTC ISO 8601 timestamp. */
  at: string;
  /** Notification title; defaults to 'Task reminder'. */
  heading?: string;
};

export type DailyReminder = { hour: number; minute: number; heading: string; body: string };

/**
 * Local-only task reminders. Permission is requested the first time a reminder
 * is scheduled, never at startup. Scheduling returns the notification id to
 * store with the task, or null if it could not be scheduled.
 */
export function createReminders(api: NotificationsApi = Notifications, now: () => Date = () => new Date()) {
  async function ensurePermission(): Promise<boolean> {
    const current = await api.getPermissionsAsync();
    if (current.granted) return true;
    if (!current.canAskAgain) return false;
    return (await api.requestPermissionsAsync()).granted;
  }

  async function schedule({ title, at, heading = 'Task reminder' }: Reminder): Promise<string | null> {
    const date = new Date(at);
    if (Number.isNaN(date.getTime()) || date.getTime() <= now().getTime()) return null;
    if (!(await ensurePermission())) return null;
    return api.scheduleNotificationAsync({
      content: { title: heading, body: title },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: REMINDER_CHANNEL_ID },
    });
  }

  async function cancel(id: string | null | undefined): Promise<void> {
    if (id) await api.cancelScheduledNotificationAsync(id);
  }

  /** Schedules a notification repeating every day at local `hour`:`minute`. */
  async function scheduleDaily({ hour, minute, heading, body }: DailyReminder): Promise<string | null> {
    if (!(await ensurePermission())) return null;
    return api.scheduleNotificationAsync({
      content: { title: heading, body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: REMINDER_CHANNEL_ID },
    });
  }

  return {
    schedule,
    scheduleDaily,
    cancel,
    /** Cancels `previousId` (if any) and schedules `next` (if given). */
    async replace(previousId: string | null | undefined, next: Reminder | null): Promise<string | null> {
      await cancel(previousId);
      return next ? schedule(next) : null;
    },
  };
}

export type Reminders = ReturnType<typeof createReminders>;

export type SetupApi = Pick<typeof Notifications, 'setNotificationHandler' | 'setNotificationChannelAsync'>;

/**
 * Call once at startup: shows reminders while the app is in the foreground and,
 * on Android, creates the reminder channel. Does not request permission.
 */
export async function configureNotifications(
  api: SetupApi = Notifications,
  os: typeof Platform.OS = Platform.OS,
): Promise<void> {
  api.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  if (os === 'android') {
    await api.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
      name: 'Task reminders',
      importance: AndroidImportance.HIGH,
    });
  }
}

export const reminders = createReminders();

/** Parses a local 24-hour "HH:MM" time, or returns null. */
export function parseTime(time: string): { hour: number; minute: number } | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time.trim());
  return match ? { hour: Number(match[1]), minute: Number(match[2]) } : null;
}

export function hebrewReminderBody(reviewsDue: number): string {
  if (reviewsDue <= 0) return 'Time for a few minutes of Hebrew practice.';
  return `Keep your streak going — ${reviewsDue} review${reviewsDue === 1 ? '' : 's'} waiting`;
}

export type HebrewReminderSetting = { enabled: boolean; time: string };

/**
 * Cancels the previous daily Hebrew reminder and, when enabled with a valid time, schedules a new one.
 * Returns the new notification id, or null when off or it could not be scheduled.
 */
export async function syncHebrewReminder(
  api: Pick<Reminders, 'scheduleDaily' | 'cancel'>,
  previousId: string | null | undefined,
  { enabled, time }: HebrewReminderSetting,
  reviewsDue: number,
): Promise<string | null> {
  await api.cancel(previousId);
  const at = enabled ? parseTime(time) : null;
  if (!at) return null;
  return api.scheduleDaily({ ...at, heading: 'Hebrew practice', body: hebrewReminderBody(reviewsDue) });
}
