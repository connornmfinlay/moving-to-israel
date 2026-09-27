// Why: react-native exposes components through lazy getters, so the first
// render in each test file loaded (and, on a cold jest cache, transformed)
// dozens of modules inside the first test's 5s timeout. Under a parallel cold
// run that took 20-50s and failed randomly. setupFilesAfterEnv runs outside
// any test timeout, so we pay that cost here instead.
import * as RN from 'react-native';
import '@testing-library/react-native';

const used = [
  'ActivityIndicator',
  'Button',
  'Image',
  'Linking',
  'Modal',
  'Platform',
  'Pressable',
  'ScrollView',
  'StyleSheet',
  'Text',
  'TextInput',
  'View',
] as const;
for (const name of used) void RN[name];
