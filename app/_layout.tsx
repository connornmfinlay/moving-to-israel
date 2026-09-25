import { Stack, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { getDatabase } from '../src/db/client';
import { createProfileRepository } from '../src/db/repos';
import { needsOnboarding } from '../src/onboarding/questions';

export default function RootLayout() {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    getDatabase()
      .then((db) => {
        if (active && needsOnboarding(createProfileRepository(db).list())) router.replace('/onboarding');
      })
      .catch((error) => console.error('Failed to open database', error));
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <Stack>
      <Stack.Screen name="onboarding" options={{ title: 'Welcome', gestureEnabled: false }} />
    </Stack>
  );
}
