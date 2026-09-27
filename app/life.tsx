import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { askHref } from '../src/components/AskChip';
import { LifeList, type LifeCategory } from '../src/components/LifeList';
import { getDatabase } from '../src/db/client';
import { type BucketItem, createBucketItemRepository } from '../src/db/repos';
import { attachPhoto, deletePhoto } from '../src/photos';

export default function Life() {
  const router = useRouter();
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
        repo.toggleDone(id);
        setItems(repo.list());
      })
      .catch((error) => console.error('Failed to update bucket item', error));
  }, []);

  const pickPhoto = useCallback((id: number) => {
    getDatabase()
      .then(async (db) => {
        const repo = createBucketItemRepository(db);
        const previous = repo.list().find((item) => item.id === id)?.photoUri;
        if (await attachPhoto(previous, (uri) => !!repo.update(id, { photoUri: uri }))) setItems(repo.list());
      })
      .catch((error) => console.error('Failed to attach photo', error));
  }, []);

  const removePhoto = useCallback((id: number) => {
    getDatabase()
      .then((db) => {
        const repo = createBucketItemRepository(db);
        const previous = repo.list().find((item) => item.id === id)?.photoUri;
        repo.update(id, { photoUri: null });
        deletePhoto(previous);
        setItems(repo.list());
      })
      .catch((error) => console.error('Failed to remove photo', error));
  }, []);

  return (
    <LifeList
      items={items}
      onAdd={add}
      onToggleDone={toggleDone}
      onPickPhoto={pickPhoto}
      onRemovePhoto={removePhoto}
      onAsk={(q) => router.push(askHref(q))}
    />
  );
}
