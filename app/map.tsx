import { Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { PlacesMap, type NewMapPlace } from '../src/components/PlacesMap';
import { getDatabase } from '../src/db/client';
import { createPlaceRepository, type Place } from '../src/db/repos';
import { attachPhoto, deletePhoto } from '../src/photos';

export default function MapScreen() {
  const [places, setPlaces] = useState<Place[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getDatabase()
        .then((db) => {
          if (active) setPlaces(createPlaceRepository(db).list());
        })
        .catch((error) => console.error('Failed to load places', error));
      return () => {
        active = false;
      };
    }, []),
  );

  const add = useCallback((place: NewMapPlace) => {
    getDatabase()
      .then((db) => {
        const repo = createPlaceRepository(db);
        repo.create(place);
        setPlaces(repo.list());
      })
      .catch((error) => console.error('Failed to add place', error));
  }, []);

  const remove = useCallback((id: number) => {
    getDatabase()
      .then((db) => {
        const repo = createPlaceRepository(db);
        deletePhoto(repo.delete(id)?.photoUri);
        setPlaces(repo.list());
      })
      .catch((error) => console.error('Failed to delete place', error));
  }, []);

  const pickPhoto = useCallback((id: number) => {
    getDatabase()
      .then(async (db) => {
        const repo = createPlaceRepository(db);
        const previous = repo.list().find((p) => p.id === id)?.photoUri;
        if (await attachPhoto(previous, (uri) => !!repo.update(id, { photoUri: uri }))) setPlaces(repo.list());
      })
      .catch((error) => console.error('Failed to attach photo', error));
  }, []);

  const removePhoto = useCallback((id: number) => {
    getDatabase()
      .then((db) => {
        const repo = createPlaceRepository(db);
        const previous = repo.list().find((p) => p.id === id)?.photoUri;
        repo.update(id, { photoUri: null });
        deletePhoto(previous);
        setPlaces(repo.list());
      })
      .catch((error) => console.error('Failed to remove photo', error));
  }, []);

  return (
    <>
      <Stack.Screen options={{ title: 'Map' }} />
      <PlacesMap
        places={places}
        onAdd={add}
        onDelete={remove}
        onPickPhoto={pickPhoto}
        onRemovePhoto={removePhoto}
      />
    </>
  );
}
