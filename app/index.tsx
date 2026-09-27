import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { askHref } from '../src/components/AskChip';
import { Dashboard } from '../src/components/Dashboard';
import { getDatabase } from '../src/db/client';
import {
  type Adventure, type Task, createAdventureRepository, createProfileRepository, createTaskRepository,
} from '../src/db/repos';
import { currentTopics, phraseOfTheDay } from '../src/logic/hebrew';
import { settlingDay } from '../src/logic/settling';

export default function Home() {
  const router = useRouter();
  const [name, setName] = useState<string | null>(null);
  const [moveDate, setMoveDate] = useState<string | null>(null);
  const [destinationCity, setDestinationCity] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [adventures, setAdventures] = useState<Adventure[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getDatabase()
        .then((db) => {
          if (!active) return;
          const profile = createProfileRepository(db).list()[0];
          setName(profile?.name ?? null);
          setMoveDate(profile?.moveDate ?? null);
          setDestinationCity(profile?.destinationCity ?? null);
          setTasks(createTaskRepository(db).list());
          if (settlingDay(profile?.moveDate) !== null) {
            const adventureRepo = createAdventureRepository(db);
            adventureRepo.seedIfEmpty();
            setAdventures(adventureRepo.list());
          }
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
      destinationCity={destinationCity}
      tasks={tasks}
      onOpenTask={(id) => router.push(`/tasks/${id}`)}
      onOpenSettings={() => router.push('/settings')}
      onOpenTimeline={() => router.push('/timeline')}
      phraseOfTheDay={phraseOfTheDay(currentTopics(moveDate, openCategories))}
      onOpenHebrew={() => router.push('/hebrew')}
      adventures={adventures}
      onOpenAdventures={() => router.push('/adventures')}
      onAsk={(q) => router.push(askHref(q))}
    />
  );
}
