// Why: jest-expo transforms every asset require to `module.exports = 1` and mocks
// `react-native/asset-registry`, but from React Native 0.88 expo-asset reads the registry
// through `import { AssetRegistry } from 'react-native'`, which that mock no longer covers.
// Register one placeholder so asset id 1 resolves, as it did under the mock.
import { AssetRegistry } from 'react-native';

AssetRegistry.registerAsset({
  fileSystemLocation: '/assets',
  httpServerLocation: '/assets',
  name: 'placeholder',
  type: 'png',
  scales: [1],
  hash: 'md5',
  width: 1,
  height: 1,
});
