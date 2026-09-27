import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Timeline } from '../src/components/Timeline';
import { getDatabase } from '../src/db/client';
import { type Task, createProfileRepository, createTaskRepository } from '../src/db/repos';

export default function TimelineScreen() {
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
        .catch((error) => console.error('Failed to load timeline', error));
      return () => {
        active = false;
      };
    }, []),
  );

  return (
    <>
      <Stack.Screen options={{ title: 'Timeline' }} />
      <Timeline
        moveDate={moveDate}
        tasks={tasks}
        onOpenTask={(id) => router.push(`/tasks/${id}`)}
        onOpenSettings={() => router.push('/settings')}
      />
    </>
  );
}
