import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking } from 'react-native';
import { Subtasks } from '../../src/components/Subtasks';
import { TaskDetail, type TaskDetailUpdate } from '../../src/components/TaskDetail';
import { getDatabase } from '../../src/db/client';
import { type Subtask, type Task, createSubtaskRepository, createTaskRepository } from '../../src/db/repos';
import { reminders } from '../../src/notifications';
import { EmptyState, Screen } from '../../src/ui';

export default function TaskDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const taskId = Number(id);
  const [task, setTask] = useState<Task | null | undefined>(undefined);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);

  useEffect(() => {
    let active = true;
    getDatabase()
      .then((db) => {
        if (!active) return;
        setTask(createTaskRepository(db).list().find((t) => t.id === taskId) ?? null);
        setSubtasks(createSubtaskRepository(db).listByTaskId(taskId));
      })
      .catch((error) => console.error('Failed to load task', error));
    return () => {
      active = false;
    };
  }, [taskId]);

  const save = (update: TaskDetailUpdate) => {
    if (!task) return;
    // Reschedule when the time or notification title changes, or retry if an earlier attempt failed.
    const reminderChanged =
      update.reminderAt !== task.reminderAt ||
      (!!update.reminderAt && update.title !== task.title) ||
      (!!update.reminderAt && !task.reminderNotificationId && !task.done);
    const notificationId = reminderChanged
      ? reminders
          .replace(
            task.reminderNotificationId,
            update.reminderAt && !task.done ? { title: update.title, at: update.reminderAt } : null,
          )
          .catch((error) => {
            // Never lose the task edits because of a notification failure.
            console.error('Failed to schedule reminder', error);
            return null;
          })
      : Promise.resolve(task.reminderNotificationId);
    Promise.all([getDatabase(), notificationId])
      .then(([db, reminderNotificationId]) => {
        createTaskRepository(db).update(taskId, { ...update, reminderNotificationId });
        router.back();
      })
      .catch((error) => console.error('Failed to save task', error));
  };

  const changeSubtasks = (change: (repo: ReturnType<typeof createSubtaskRepository>) => void) => {
    getDatabase()
      .then((db) => {
        const repo = createSubtaskRepository(db);
        change(repo);
        setSubtasks(repo.listByTaskId(taskId));
      })
      .catch((error) => console.error('Failed to update subtasks', error));
  };

  const openLink = (url: string) => {
    Linking.openURL(url).catch((error) => console.error('Failed to open link', error));
  };

  if (task === undefined) return null;
  if (task === null) {
    return (
      <Screen>
        <EmptyState icon="search-outline" title="Task not found" message="It may have been deleted." />
      </Screen>
    );
  }
  return (
    <TaskDetail key={task.id} task={task} onSave={save} onOpenLink={openLink}>
      <Subtasks
        subtasks={subtasks}
        onAdd={(title) => changeSubtasks((repo) => repo.create({ taskId, title }))}
        onToggle={(sid) => changeSubtasks((repo) => repo.toggleDone(sid))}
        onDelete={(sid) => changeSubtasks((repo) => repo.delete(sid))}
      />
    </TaskDetail>
  );
}
