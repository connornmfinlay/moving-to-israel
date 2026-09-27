import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Text } from 'react-native';
import { Settings, type SettingsForm } from '../src/components/Settings';
import { getDatabase } from '../src/db/client';
import {
  createHebrewProgressRepository, createProfileRepository, createTaskRepository, type Profile,
} from '../src/db/repos';
import { reviewsDue } from '../src/logic/srs';
import { type HebrewReminderSetting, reminders, syncHebrewReminder } from '../src/notifications';
import { newPlanTasks } from '../src/plan/diff';
import type { GeneratedTask } from '../src/plan/generate';
import { addPlanTasks, saveSettings } from '../src/plan/persist';
import { Screen, typography } from '../src/ui';

const pad = (n: number) => String(n).padStart(2, '0');
const localDay = (now: Date) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

function toForm(profile: Profile): SettingsForm {
  return {
    name: profile.name,
    moveDate: profile.moveDate ?? undefined,
    movingFrom: profile.movingFrom ?? undefined,
    destinationCity: profile.destinationCity ?? undefined,
    occupation: profile.occupation ?? undefined,
    makingAliyah: profile.makingAliyah ?? undefined,
    hasPets: profile.hasPets ?? undefined,
    shipping: profile.shipping ?? undefined,
    household: profile.household ?? undefined,
    partnerStatus: profile.partnerStatus ?? undefined,
    currentHome: profile.currentHome ?? undefined,
    jobStatus: profile.jobStatus ?? undefined,
    hebrewLevel: profile.hebrewLevel ?? undefined,
    willDrive: profile.willDrive ?? undefined,
  };
}

export default function SettingsScreen() {
  const [profile, setProfile] = useState<Profile | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getDatabase()
        .then((db) => {
          if (active) setProfile(createProfileRepository(db).list()[0] ?? null);
        })
        .catch((error) => console.error('Failed to load settings', error));
      return () => {
        active = false;
      };
    }, []),
  );

  const save = useCallback(
    async (values: SettingsForm) => {
      if (!profile) return;
      const db = await getDatabase();
      const updated = await saveSettings(createProfileRepository(db), reminders, profile, {
        name: values.name,
        moveDate: values.moveDate ?? null,
        movingFrom: values.movingFrom ?? null,
        destinationCity: values.destinationCity ?? null,
        occupation: values.occupation ?? null,
        makingAliyah: values.makingAliyah ?? null,
        hasPets: values.hasPets ?? null,
        shipping: values.shipping ?? null,
        household: values.household ?? null,
        partnerStatus: values.partnerStatus ?? null,
        currentHome: values.currentHome ?? null,
        jobStatus: values.jobStatus ?? null,
        hebrewLevel: values.hebrewLevel ?? null,
        willDrive: values.willDrive ?? null,
      });
      setProfile(updated);
      return newPlanTasks(updated, createTaskRepository(db).list());
    },
    [profile],
  );

  const changeHebrewReminder = useCallback(
    async (next: HebrewReminderSetting): Promise<HebrewReminderSetting> => {
      if (!profile) return next;
      const db = await getDatabase();
      const due = reviewsDue(createHebrewProgressRepository(db).list(), localDay(new Date()));
      const id = await syncHebrewReminder(reminders, profile.hebrewReminderNotificationId, next, due);
      const enabled = next.enabled && id !== null;
      const updated = createProfileRepository(db).update(profile.id, {
        hebrewReminderEnabled: enabled,
        hebrewReminderTime: next.time,
        hebrewReminderNotificationId: id,
      });
      if (updated) setProfile(updated);
      return { enabled, time: next.time };
    },
    [profile],
  );

  const addTasks = useCallback(async (tasks: GeneratedTask[]) => {
    addPlanTasks(await getDatabase(), tasks);
  }, []);

  if (!profile)
    return (
      <Screen>
        <Text style={typography.callout}>Loading...</Text>
      </Screen>
    );
  return (
    <Settings
      key={profile.id}
      initial={toForm(profile)}
      onSave={save}
      onAddTasks={addTasks}
      hebrewReminder={{ enabled: profile.hebrewReminderEnabled, time: profile.hebrewReminderTime }}
      onChangeHebrewReminder={changeHebrewReminder}
    />
  );
}
