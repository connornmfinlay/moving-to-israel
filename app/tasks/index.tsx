import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { askHref } from '../../src/components/AskChip';
import { TaskList } from '../../src/components/TaskList';
import { getDatabase } from '../../src/db/client';
import { type Task, createTaskRepository } from '../../src/db/repos';
import { reminders } from '../../src/notifications';

export default function Tasks() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getDatabase()
        .then((db) => {
          if (active) setTasks(createTaskRepository(db).list());
        })
        .catch((error) => console.error('Failed to load tasks', error));
      return () => {
        active = false;
      };
    }, []),
  );

  const toggleDone = useCallback((id: number) => {
    getDatabase()
      .then((db) => {
        const repo = createTaskRepository(db);
        const updated = repo.toggleDone(id);
        if (updated?.done && updated.reminderNotificationId) {
          reminders
            .cancel(updated.reminderNotificationId)
            .then(() => repo.update(id, { reminderNotificationId: null }))
            .catch((error) => console.error('Failed to cancel reminder', error));
        } else if (updated && !updated.done && updated.reminderAt) {
          // Past reminders are not scheduled and store null.
          reminders
            .replace(updated.reminderNotificationId, { title: updated.title, at: updated.reminderAt })
            .then((reminderNotificationId) => {
              // The task may have been marked done again while scheduling; drop the new reminder.
              if (repo.list().find((t) => t.id === id)?.done) return reminders.cancel(reminderNotificationId);
              repo.update(id, { reminderNotificationId });
            })
            .catch((error) => console.error('Failed to reschedule reminder', error));
        }
        setTasks(repo.list());
      })
      .catch((error) => console.error('Failed to update task', error));
  }, []);

  return (
    <TaskList
      tasks={tasks}
      onToggleDone={toggleDone}
      onOpenTask={(id) => router.push(`/tasks/${id}`)}
      onAsk={(q) => router.push(askHref(q))}
    />
  );
}
