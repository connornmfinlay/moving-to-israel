import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { LifeList, type LifeCategory } from '../src/components/LifeList';
import { getDatabase } from '../src/db/client';
import { type BucketItem, createBucketItemRepository } from '../src/db/repos';

export default function Life() {
  const [items, setItems] = useState<BucketItem[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getDatabase()
        .then((db) => {
          if (active) setItems(createBucketItemRepository(db).list());
        })
        .catch((error) => console.error('Failed to load bucket list', error));
      return () => {
        active = false;
      };
    }, []),
  );

  const add = useCallback((item: { title: string; category: LifeCategory }) => {
    getDatabase()
      .then((db) => {
        const repo = createBucketItemRepository(db);
        repo.create(item);
        setItems(repo.list());
      })
      .catch((error) => console.error('Failed to add bucket item', error));
  }, []);

  const toggleDone = useCallback((id: number) => {
    getDatabase()
      .then((db) => {
        const repo = createBucketItemRepository(db);
        const item = repo.list().find((i) => i.id === id);
        if (item) repo.update(id, { done: !item.done });
        setItems(repo.list());
      })
      .catch((error) => console.error('Failed to update bucket item', error));
  }, []);

  return <LifeList items={items} onAdd={add} onToggleDone={toggleDone} />;
}
