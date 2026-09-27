import { Stack, useRouter } from 'expo-router';
import { MoreHub } from '../src/components/MoreHub';

export default function MoreScreen() {
  const router = useRouter();
  return (
    <>
      <Stack.Screen options={{ title: 'More' }} />
      <MoreHub onNavigate={(route) => router.navigate(route)} />
    </>
  );
}
