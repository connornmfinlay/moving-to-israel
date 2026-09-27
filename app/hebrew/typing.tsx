import { Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { HebrewTyping, type ProgressRow, type TypingActivity } from '../../src/components/HebrewTyping';
import { getDatabase } from '../../src/db/client';
import { createHebrewProgressRepository } from '../../src/db/repos';
import { review, type Grade } from '../../src/logic/srs';
import { lessonProgress } from '../../src/logic/typing';

const pad = (n: number) => String(n).padStart(2, '0');
const localToday = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export default function HebrewTypingScreen() {
  const [progress, setProgress] = useState<ProgressRow[] | null>(null);
  const today = localToday();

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

  const grade = useCallback((itemId: string, g: Grade) => {
    getDatabase()
      .then((db) => {
        const repo = createHebrewProgressRepository(db);
        const day = localToday();
        repo.upsert(itemId, review(repo.get(itemId) ?? null, g, day));
        setProgress(repo.list());
      })
      .catch((error) => console.error('Failed to save Hebrew progress', error));
  }, []);

  const lessonResult = useCallback((lessonId: string, passed: boolean) => {
    getDatabase()
      .then((db) => {
        const repo = createHebrewProgressRepository(db);
        repo.upsert(lessonId, lessonProgress(repo.get(lessonId) ?? null, passed, localToday()));
        setProgress(repo.list());
      })
      .catch((error) => console.error('Failed to save lesson progress', error));
  }, []);

  const activity = useCallback((delta: TypingActivity) => {
    getDatabase()
      .then((db) => createHebrewProgressRepository(db).recordActivity(localToday(), delta))
      .catch((error) => console.error('Failed to record typing activity', error));
  }, []);

  return (
    <>
      <Stack.Screen options={{ title: 'Typing' }} />
      {progress ? <HebrewTyping progress={progress} today={today} onGrade={grade} onLessonResult={lessonResult} onActivity={activity} /> : null}
    </>
  );
}
