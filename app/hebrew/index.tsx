import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { HebrewHub, type HebrewHubTarget } from '../../src/components/HebrewHub';
import { getDatabase } from '../../src/db/client';
import { createHebrewProgressRepository, createProfileRepository, createTaskRepository } from '../../src/db/repos';
import type { HebrewTopic } from '../../src/hebrew/phrases';
import { loadHebrewState, type HebrewState } from '../../src/hebrew/store';
import { currentTopics } from '../../src/logic/hebrew';
import { dueReviewCount, localDate } from '../../src/logic/hebrewPractice';

export default function HebrewScreen() {
  const router = useRouter();
  const seeded = useRef(false);
  const [topics, setTopics] = useState<HebrewTopic[] | null>(null);
  const [state, setState] = useState<HebrewState>({ progress: [], streak: 0 });
  const today = localDate();

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getDatabase()
        .then((db) => {
          if (!active) return;
          if (!seeded.current) {
            createHebrewProgressRepository(db).seedFromLearned(today);
            seeded.current = true;
          }
          const moveDate = createProfileRepository(db).list()[0]?.moveDate ?? null;
          const openCategories = createTaskRepository(db).list()
            .filter((task) => !task.done).map((task) => task.category);
          setTopics(currentTopics(moveDate, openCategories));
          setState(loadHebrewState(db, today));
        })
        .catch((error) => console.error('Failed to load Hebrew progress', error));
      return () => {
        active = false;
      };
    }, [today]),
  );

  const open = useCallback((target: HebrewHubTarget) => {
    if (target.kind === 'review') router.push('/hebrew/practice?mode=flashcards');
    else if (target.kind === 'topic') router.push(`/hebrew/topic/${target.topic}`);
    else if (target.mode === 'typing' || target.mode === 'alphabet' || target.mode === 'cursive') router.push(`/hebrew/${target.mode}`);
    else router.push(`/hebrew/practice?mode=${target.mode}`);
  }, [router]);

  return (
    <>
      <Stack.Screen options={{ title: 'Hebrew' }} />
      {topics ? (
        <HebrewHub
          currentTopics={topics}
          progress={state.progress}
          dueCount={dueReviewCount(state.progress, today)}
          streak={state.streak}
          onOpen={open}
        />
      ) : null}
    </>
  );
}
