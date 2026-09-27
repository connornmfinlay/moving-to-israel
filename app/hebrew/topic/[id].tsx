import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { HebrewTopic } from '../../../src/components/HebrewTopic';
import { getDatabase } from '../../../src/db/client';
import { createHebrewProgressRepository } from '../../../src/db/repos';
import { HEBREW_TOPIC_INFO } from '../../../src/hebrew/phrases';
import { isHebrewTopic, type ProgressRow } from '../../../src/logic/hebrewPractice';
import { EmptyState } from '../../../src/ui';

export default function HebrewTopicScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [progress, setProgress] = useState<ProgressRow[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getDatabase()
        .then((db) => {
          if (active) setProgress(createHebrewProgressRepository(db).list());
        })
        .catch((error) => console.error('Failed to load Hebrew progress', error));
      return () => {
        active = false;
      };
    }, []),
  );

  if (!isHebrewTopic(id)) {
    return <EmptyState icon="alert-circle-outline" title="Topic not found" actionLabel="Back" onAction={() => router.back()} />;
  }

  return (
    <>
      <Stack.Screen options={{ title: HEBREW_TOPIC_INFO[id].label }} />
      <HebrewTopic
        topic={id}
        progress={progress}
        onPractise={() => router.push(`/hebrew/practice?mode=flashcards&topic=${id}`)}
      />
    </>
  );
}
