import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Dashboard } from '../src/components/Dashboard';
import { getDatabase } from '../src/db/client';
import { type Task, createProfileRepository, createTaskRepository } from '../src/db/repos';

export default function Home() {
  const router = useRouter();
  const [moveDate, setMoveDate] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getDatabase()
        .then((db) => {
          if (!active) return;
          setMoveDate(createProfileRepository(db).list()[0]?.moveDate ?? null);
          setTasks(createTaskRepository(db).list());
        })
        .catch((error) => console.error('Failed to load dashboard', error));
      return () => {
        active = false;
      };
    }, []),
  );

  return (
    <Dashboard
      moveDate={moveDate}
      tasks={tasks}
      onOpenTask={(id) => router.push(`/tasks/${id}`)}
      onOpenSettings={() => router.push('/settings')}
      onOpenTimeline={() => router.push('/timeline')}
    />
  );
}
