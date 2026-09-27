import { Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Adventures } from '../src/components/Adventures';
import { getDatabase } from '../src/db/client';
import { type Adventure, createAdventureRepository } from '../src/db/repos';

export default function AdventuresScreen() {
  const [adventures, setAdventures] = useState<Adventure[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getDatabase()
        .then((db) => {
          if (!active) return;
          const repo = createAdventureRepository(db);
          repo.seedIfEmpty();
          setAdventures(repo.list());
        })
        .catch((error) => console.error('Failed to load adventures', error));
      return () => {
        active = false;
      };
    }, []),
  );

  const toggle = useCallback((id: number) => {
    getDatabase()
      .then((db) => {
        const repo = createAdventureRepository(db);
        repo.toggleDone(id);
        setAdventures(repo.list());
      })
      .catch((error) => console.error('Failed to update adventure', error));
  }, []);

  return (
    <>
      <Stack.Screen options={{ title: 'First 100 Days' }} />
      {adventures ? <Adventures adventures={adventures} onToggle={toggle} /> : null}
    </>
  );
}
