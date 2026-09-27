// Jest mock for expo-speech: no native TTS in tests. Defaults to one Hebrew voice.
module.exports = {
  __esModule: true,
  speak: jest.fn(),
  stop: jest.fn(() => Promise.resolve()),
  isSpeakingAsync: jest.fn(() => Promise.resolve(false)),
  getAvailableVoicesAsync: jest.fn(() =>
    Promise.resolve([{ identifier: 'he-IL-default', name: 'Hebrew', quality: 'Default', language: 'he-IL' }]),
  ),
};
