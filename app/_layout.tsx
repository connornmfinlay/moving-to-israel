import { Stack, usePathname, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, Text } from 'react-native';
import { NavBar } from '../src/components/NavBar';
import { type Capture, QuickCapture, saveCapture } from '../src/components/QuickCapture';
import { getDatabase } from '../src/db/client';
import { createBucketItemRepository, createProfileRepository, createTaskRepository } from '../src/db/repos';
import { configureNotifications } from '../src/notifications';
import { needsOnboarding } from '../src/onboarding/questions';

// Once per app start, so reminders also show while the app is open.
configureNotifications().catch((error) => console.error('Failed to configure notifications', error));

export default function RootLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const [capturing, setCapturing] = useState(false);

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

  const save = useCallback(
    (capture: Capture) => {
      getDatabase()
        .then((db) => {
          const route = saveCapture(
            { tasks: createTaskRepository(db), bucketItems: createBucketItemRepository(db) },
            capture,
          );
          setCapturing(false);
          // Navigating (re)focuses the target list, which reloads from the repo.
          router.navigate(route);
        })
        .catch((error) => console.error('Failed to save capture', error));
    },
    [router],
  );

  return (
    <>
      <Stack>
        <Stack.Screen name="onboarding" options={{ title: 'Welcome', gestureEnabled: false }} />
      </Stack>
      {pathname !== '/onboarding' ? <NavBar pathname={pathname} onNavigate={(route) => router.navigate(route)} /> : null}
      {pathname !== '/onboarding' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Quick capture"
          onPress={() => setCapturing(true)}
          style={{
            position: 'absolute',
            right: 20,
            bottom: 96,
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: '#2563eb',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: 'white', fontSize: 28 }}>+</Text>
        </Pressable>
      ) : null}
      <Modal visible={capturing} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setCapturing(false)}>
        <QuickCapture onSave={save} onCancel={() => setCapturing(false)} />
      </Modal>
    </>
  );
}
