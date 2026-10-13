import { GveretLevin_400Regular } from '@expo-google-fonts/gveret-levin';
import { useFonts } from 'expo-font';
import { Stack, usePathname, useRouter } from 'expo-router';
import { useCallback, useContext, useEffect, useState } from 'react';
import { Modal, Pressable } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { NAV_BAR_HEIGHT, NavBar } from '../src/components/NavBar';
import { type Capture, QuickCapture, saveCapture } from '../src/components/QuickCapture';
import { getDatabase } from '../src/db/client';
import { createBucketItemRepository, createProfileRepository, createTaskRepository } from '../src/db/repos';
import { CURSIVE_FONT } from '../src/hebrew/cursive';
import { configureNotifications } from '../src/notifications';
import { needsOnboarding } from '../src/onboarding/questions';
import { colors, Icon, shadow, spacing } from '../src/ui';

// Once per app start, so reminders also show while the app is open.
configureNotifications().catch((error) => console.error('Failed to configure notifications', error));

export default function RootLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const [capturing, setCapturing] = useState(false);
  // Cursive Hebrew font. Not awaited: text falls back to the system font until it is ready.
  useFonts({ [CURSIVE_FONT]: GveretLevin_400Regular });
  const bottomInset = useContext(SafeAreaInsetsContext)?.bottom ?? 0;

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
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
          headerTintColor: colors.primary,
          headerTitleStyle: { fontWeight: '600', color: colors.text },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Moving to Israel' }} />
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
            right: spacing.lg,
            bottom: NAV_BAR_HEIGHT + Math.max(bottomInset, 8) + spacing.md,
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
            ...shadow,
            shadowOpacity: 0.25,
            shadowColor: colors.primary,
            elevation: 6,
          }}
        >
          <Icon name="add" size={30} color={colors.white} />
        </Pressable>
      ) : null}
      <Modal visible={capturing} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setCapturing(false)}>
        <QuickCapture onSave={save} onCancel={() => setCapturing(false)} />
      </Modal>
    </>
  );
}
