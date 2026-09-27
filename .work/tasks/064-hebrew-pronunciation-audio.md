# Hebrew pronunciation audio
Status: todo

## Goal
Hear phrases spoken with the device's Hebrew text-to-speech voice.

## Acceptance criteria
- Install expo-speech via `npx expo install`; jest mock
- src/hebrew/speech.ts: `speakHebrew(text, { rate })` using language 'he-IL', slightly slower default rate for learners, stops any current utterance first; `hasHebrewVoice()` via getAvailableVoicesAsync (cached), false on error
- src/components/SpeakButton.tsx (src/ui styling, speaker icon, accessibility label "Play pronunciation"), shows a subtle disabled state with a hint when no Hebrew voice is available
- Add SpeakButton to the existing Hebrew phrase cards and the dashboard phrase-of-the-day card
- Tests: speak called with he-IL and text, stop before speak, no-voice state, button renders and presses

## Files likely touched
- package.json, src/hebrew/speech.ts, src/components/SpeakButton.tsx, src/components/Hebrew.tsx, src/components/Dashboard.tsx, tests/hebrew-speech.test.tsx, jest mock

## Out of scope
- Recording/speech recognition
