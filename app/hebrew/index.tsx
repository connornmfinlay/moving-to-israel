import { Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Hebrew } from '../../src/components/Hebrew';
import { getDatabase } from '../../src/db/client';
import { createHebrewLearnedRepository, createProfileRepository, createTaskRepository, type Db } from '../../src/db/repos';
import type { HebrewTopic } from '../../src/hebrew/phrases';
import { currentTopics } from '../../src/logic/hebrew';

function learnedSet(db: Db): Set<string> {
  return new Set(createHebrewLearnedRepository(db).list().map((row) => row.phraseId));
}

export default function HebrewScreen() {
  const [topics, setTopics] = useState<HebrewTopic[] | null>(null);
  const [learned, setLearned] = useState<Set<string>>(new Set());

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getDatabase()
        .then((db) => {
          if (!active) return;
          const moveDate = createProfileRepository(db).list()[0]?.moveDate ?? null;
          const openCategories = createTaskRepository(db).list()
            .filter((task) => !task.done).map((task) => task.category);
          setTopics(currentTopics(moveDate, openCategories));
          setLearned(learnedSet(db));
        })
        .catch((error) => console.error('Failed to load Hebrew phrases', error));
      return () => {
        active = false;
      };
    }, []),
  );

  const toggle = useCallback((phraseId: string, markLearned: boolean) => {
    getDatabase()
      .then((db) => {
        const repo = createHebrewLearnedRepository(db);
        if (markLearned) repo.markLearned(phraseId);
        else repo.unmark(phraseId);
        setLearned(learnedSet(db));
      })
      .catch((error) => console.error('Failed to update learned phrase', error));
  }, []);

  return (
    <>
      <Stack.Screen options={{ title: 'Hebrew' }} />
      {topics ? <Hebrew currentTopics={topics} learnedIds={learned} onToggleLearned={toggle} /> : null}
    </>
  );
}
