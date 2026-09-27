import { Stack } from 'expo-router';
import { HebrewAlphabet } from '../../src/components/HebrewAlphabet';

export default function HebrewAlphabetScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Alphabet' }} />
      <HebrewAlphabet />
    </>
  );
}
