import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { HebrewPractice } from '../../src/components/HebrewPractice';
import { getDatabase } from '../../src/db/client';
import { loadHebrewState, recordAnswer } from '../../src/hebrew/store';
import { buildSession, isHebrewTopic, isPracticeMode, localDate } from '../../src/logic/hebrewPractice';
import type { Grade } from '../../src/logic/srs';

export default function HebrewPracticeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string; topic?: string }>();
  const mode = isPracticeMode(params.mode) ? params.mode : 'flashcards';
  const topic = isHebrewTopic(params.topic) ? params.topic : undefined;
  const [session, setSession] = useState<string[] | null>(null);
  const [streak, setStreak] = useState(0);

  // Build the session once on entry so answers do not reshuffle it.
  useEffect(() => {
    let active = true;
    const today = localDate();
    getDatabase()
      .then((db) => {
        if (!active) return;
        const state = loadHebrewState(db, today);
        setSession(buildSession(state.progress, today, topic));
        setStreak(state.streak);
      })
      .catch((error) => console.error('Failed to start Hebrew practice', error));
    return () => {
      active = false;
    };
  }, [topic]);

  const answer = useCallback((itemId: string, grade: Grade) => {
    const today = localDate();
    getDatabase()
      .then((db) => {
        recordAnswer(db, itemId, grade, today);
        setStreak(loadHebrewState(db, today).streak);
      })
      .catch((error) => console.error('Failed to save Hebrew answer', error));
  }, []);

  return (
    <>
      <Stack.Screen options={{ title: mode === 'choice' ? 'Multiple choice' : 'Flashcards' }} />
      {session ? (
        <HebrewPractice mode={mode} itemIds={session} streak={streak} onAnswer={answer} onFinish={() => router.back()} />
      ) : null}
    </>
  );
}
