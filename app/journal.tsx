import { Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Journal } from '../src/components/Journal';
import { getDatabase } from '../src/db/client';
import { createJournalRepository, createProfileRepository, type Db, type JournalEntry } from '../src/db/repos';

export default function JournalScreen() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [moveDate, setMoveDate] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getDatabase()
        .then((db) => {
          if (!active) return;
          setEntries(createJournalRepository(db).list());
          setMoveDate(createProfileRepository(db).list()[0]?.moveDate ?? null);
        })
        .catch((error) => console.error('Failed to load journal', error));
      return () => {
        active = false;
      };
    }, []),
  );

  const mutate = useCallback((label: string, change: (db: Db) => void) => {
    getDatabase()
      .then((db) => {
        change(db);
        setEntries(createJournalRepository(db).list());
      })
      .catch((error) => console.error(`Failed to ${label}`, error));
  }, []);

  return (
    <>
      <Stack.Screen options={{ title: 'Journal' }} />
      <Journal
        entries={entries}
        moveDate={moveDate}
        onAdd={(entry) => mutate('add journal entry', (db) => createJournalRepository(db).create(entry))}
        onDelete={(id) => mutate('delete journal entry', (db) => createJournalRepository(db).delete(id))}
      />
    </>
  );
}
