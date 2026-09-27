import * as Speech from 'expo-speech';

export const HEBREW_LANGUAGE = 'he-IL';
/** Slightly slower than normal (1.0) so learners can follow along. */
export const LEARNER_RATE = 0.8;

/** Speak Hebrew text with the device TTS voice, cutting off anything already playing. */
export function speakHebrew(text: string, { rate = LEARNER_RATE }: { rate?: number } = {}): void {
  void Speech.stop();
  Speech.speak(text, { language: HEBREW_LANGUAGE, rate });
}

let voiceCheck: Promise<boolean> | null = null;

/** Whether the device has a Hebrew TTS voice. Cached after the first lookup; false on error. */
export function hasHebrewVoice(): Promise<boolean> {
  voiceCheck ??= Speech.getAvailableVoicesAsync()
    .then((voices) => voices.some((v) => /^(he|iw)\b/i.test(v.language)))
    .catch(() => false);
  return voiceCheck;
}

/** Test-only: forget the cached voice lookup. */
export function resetHebrewVoiceCache(): void {
  voiceCheck = null;
}
