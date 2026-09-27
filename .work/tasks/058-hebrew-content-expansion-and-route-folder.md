# Hebrew content expansion (phrases + vocabulary) and route folder
Status: done

## Goal
The user wants the Hebrew section expanded a lot. Grow the content from ~70 phrases in 7 topics to a substantial beginner-to-lower-intermediate course, and prepare routes for sub-screens.

## Acceptance criteria
- Keep every existing phrase id and topic id (learned progress is stored against ids); only add
- Extend `Phrase` with optional `notes` (usage/grammar tip) and optional `forms` ({ m: {hebrew, transliteration}, f: {...} }) for phrases that differ by the speaker's/listener's gender; add `kind: 'phrase' | 'word'` (default phrase) so single vocabulary words can live alongside phrases
- Topic metadata: `HEBREW_TOPIC_INFO` with label, short description, Ionicons icon name, level ('beginner' | 'intermediate')
- Add topics (at least): greetings-basics, numbers, time-and-dates, food-and-restaurants, cafe, supermarket, directions, work-and-office, phone-and-internet, pharmacy, emergencies, school-and-gan, family-and-people, small-talk, feelings, weather, shabbat-and-holidays, home-and-furniture, verbs-everyday (core verbs, present tense with m/f forms), plus keep the 7 existing. Aim ~15-25 items per topic (≥350 items total), mixing phrases and words
- Content must be correct, natural modern Israeli Hebrew; transliteration consistent (ch for ח/כ, tz for צ, ' for glottal stops where helpful); no nikud in the `hebrew` field
- Validation tests: ids unique across all topics, every `hebrew` contains Hebrew letters and no Latin letters, transliteration/english non-empty, every topic has ≥12 items, info exists for every topic
- Update src/logic/hebrew.ts mappings so currentTopics uses the richer set (e.g. after arrival rotate through practical topics; before the move map task categories: housing->apartment-hunting & home-and-furniture, money->banking, immigration->bureaucracy, work->work-and-office, healthcare->pharmacy); existing tests adjusted only where the mapping intentionally changed
- Move app/hebrew.tsx to app/hebrew/index.tsx (expo-router folder) so /hebrew keeps working and sub-routes (/hebrew/alphabet, /hebrew/practice, /hebrew/typing, /hebrew/topic/[id]) can be added by later tasks; tests/imports updated

## Files likely touched
- src/hebrew/phrases.ts (may split content into src/hebrew/topics/*.ts), src/logic/hebrew.ts, app/hebrew.tsx -> app/hebrew/index.tsx, tests/hebrew.test.ts, tests/hebrew-screen.test.tsx

## Out of scope
- UI redesign of the Hebrew screen (task 062), alphabet (059), progress/SRS (060)

- NOTE: Task categories home-admin, after-arrival, packing, travel have no pre-move Hebrew topic mapping yet; Hebrew.tsx topicLabel could use HEBREW_TOPIC_INFO labels (062).
