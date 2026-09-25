import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Text } from 'react-native';
import { TaskDetail, type TaskDetailUpdate } from '../../src/components/TaskDetail';
import { getDatabase } from '../../src/db/client';
import { type Task, createTaskRepository } from '../../src/db/repos';

export default function TaskDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const taskId = Number(id);
  const [task, setTask] = useState<Task | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    getDatabase()
      .then((db) => {
        if (active) setTask(createTaskRepository(db).list().find((t) => t.id === taskId) ?? null);
      })
      .catch((error) => console.error('Failed to load task', error));
    return () => {
      active = false;
    };
  }, [taskId]);

  const save = (update: TaskDetailUpdate) => {
    getDatabase()
      .then((db) => {
        createTaskRepository(db).update(taskId, update);
        router.back();
      })
      .catch((error) => console.error('Failed to save task', error));
  };

  const openLink = (url: string) => {
    Linking.openURL(url).catch((error) => console.error('Failed to open link', error));
  };

  if (task === undefined) return null;
  if (task === null) return <Text style={{ padding: 16 }}>Task not found</Text>;
  return <TaskDetail key={task.id} task={task} onSave={save} onOpenLink={openLink} />;
}
