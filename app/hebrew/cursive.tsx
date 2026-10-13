import { Stack } from 'expo-router';
import { HebrewCursive } from '../../src/components/HebrewCursive';

export default function HebrewCursiveScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Cursive' }} />
      <HebrewCursive />
    </>
  );
}
