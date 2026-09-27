import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { defaultAiClient, type FunIdea, type Reschedule, type Suggestion } from '../src/ai/client';
import { buildSnapshot } from '../src/ai/snapshot';
import { ForgettingView } from '../src/components/Forgetting';
import { getDatabase } from '../src/db/client';
import { createProfileRepository, createTaskRepository } from '../src/db/repos';
import { bucketItems, tasks } from '../src/db/schema';
import { shiftReminder } from '../src/logic/dates';
import { reminders } from '../src/notifications';

const client = defaultAiClient();

async function loadSnapshot() {
  const db = await getDatabase();
  return buildSnapshot(createProfileRepository(db).list()[0] ?? null, createTaskRepository(db).list());
}

// One multi-row insert: all accepted tasks are saved, or none are.
async function saveTasks(accepted: Suggestion[]) {
  if (accepted.length === 0) return;
  const db = await getDatabase();
  db.insert(tasks)
    .values(accepted.map((s) => ({ title: s.title, category: s.category, deadline: s.deadline, notes: s.notes })))
    .run();
}

// Moves each accepted task's deadline; a set reminder moves by the same number of days.
async function applyReschedules(accepted: Reschedule[]) {
  if (accepted.length === 0) return;
  const db = await getDatabase();
  const byId = new Map(createTaskRepository(db).list().map((t) => [t.id, t]));
  const updates = await Promise.all(
    accepted.map(async (r) => {
      const task = byId.get(r.taskId);
      if (!task) return null;
      if (!task.reminderAt) return { id: task.id, values: { deadline: r.to } };
      const reminderAt = shiftReminder(task.reminderAt, task.deadline, r.to);
      if (reminderAt === task.reminderAt) return { id: task.id, values: { deadline: r.to } };
      const reminderNotificationId = task.done
        ? task.reminderNotificationId
        : await reminders
            .replace(task.reminderNotificationId, { title: task.title, at: reminderAt })
            .catch((error) => {
              // Never lose the deadline change because of a notification failure.
              console.error('Failed to schedule reminder', error);
              return null;
            });
      return { id: task.id, values: { deadline: r.to, reminderAt, reminderNotificationId } };
    }),
  );
  db.transaction((tx) => {
    const repo = createTaskRepository(tx);
    for (const u of updates) if (u) repo.update(u.id, u.values);
  });
}

async function saveFun(accepted: FunIdea[]) {
  if (accepted.length === 0) return;
  const db = await getDatabase();
  db.insert(bucketItems).values(accepted.map((f) => ({ title: f.title, category: f.category }))).run();
}

export default function Forgetting() {
  const router = useRouter();
  const { q } = useLocalSearchParams<{ q?: string }>();
  return (
    <>
      <Stack.Screen options={{ title: 'Assistant' }} />
      <ForgettingView
        key={typeof q === 'string' ? q : ''}
        client={client}
        loadSnapshot={loadSnapshot}
        onSave={saveTasks}
        onApplyReschedules={applyReschedules}
        onSaveFun={saveFun}
        onOpenTask={(id) => router.push(`/tasks/${id}`)}
        initialQuestion={typeof q === 'string' ? q : undefined}
      />
    </>
  );
}
