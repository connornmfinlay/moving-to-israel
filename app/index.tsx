import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Dashboard } from '../src/components/Dashboard';
import { getDatabase } from '../src/db/client';
import { type Task, createProfileRepository, createTaskRepository } from '../src/db/repos';
import { currentTopics, phraseOfTheDay } from '../src/logic/hebrew';

export default function Home() {
  const router = useRouter();
  const [name, setName] = useState<string | null>(null);
  const [moveDate, setMoveDate] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getDatabase()
        .then((db) => {
          if (!active) return;
          const profile = createProfileRepository(db).list()[0];
          setName(profile?.name ?? null);
          setMoveDate(profile?.moveDate ?? null);
          setTasks(createTaskRepository(db).list());
        })
        .catch((error) => console.error('Failed to load dashboard', error));
      return () => {
        active = false;
      };
    }, []),
  );

  const openCategories = tasks.filter((task) => !task.done).map((task) => task.category);
  return (
    <Dashboard
      name={name}
      moveDate={moveDate}
      tasks={tasks}
      onOpenTask={(id) => router.push(`/tasks/${id}`)}
      onOpenSettings={() => router.push('/settings')}
      onOpenTimeline={() => router.push('/timeline')}
      phraseOfTheDay={phraseOfTheDay(currentTopics(moveDate, openCategories))}
      onOpenHebrew={() => router.push('/hebrew')}
    />
  );
}
