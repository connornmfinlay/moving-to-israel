import * as Notifications from 'expo-notifications';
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

  return {
    schedule,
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
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
}

export const reminders = createReminders();
