# Hebrew typing trainer
Status: done

## Goal
The user asked for typing learning: learn to type Hebrew (keyboard layout) and practise producing Hebrew words by typing.

## Acceptance criteria
- /hebrew/typing (app/hebrew/typing.tsx + component) with modes:
  - Keyboard lessons: progressive lessons by row/finger (home row ש ד ג כ ע י ח ל first, then top row, bottom row, finals); drill shows a target letter/short sequence, user types with the on-screen HebrewKeyboard (hint highlight on first attempts or after a miss); tracks accuracy and speed; lesson unlocks next at ≥90% accuracy; lesson progress stored (reuse hebrew_progress with ids like `kb-lesson-1`, or activity)
  - Copy typing: shows a Hebrew word/phrase; user types it; per-character colouring using checkAnswer diff; CPM/WPM and accuracy
  - Translate typing: shows English (and optional transliteration hint toggle); user types the Hebrew; checkAnswer with `almost` tolerance and final-form hint; grades SRS progress for that item
- Input: choice between on-screen HebrewKeyboard (default, teaches layout) and the system keyboard (TextInput) for users with an iOS Hebrew keyboard enabled; show a one-line tip on enabling the Hebrew keyboard in iOS settings
- Records typing_chars/typing_ms/typing_errors via recordActivity; session summary with WPM, accuracy, most-missed letters
- Uses src/ui primitives/tokens; tests: lesson drill correct/miss/unlock, copy typing diff + stats, translate typing correct/almost/wrong + progress update, keyboard vs system input toggle

## Files likely touched
- app/hebrew/typing.tsx, src/components/HebrewTyping.tsx (split if large), src/logic/typing.ts (lessons, WPM/accuracy maths), tests/hebrew-typing.test.tsx

## Out of scope
- Hub links (062), dashboard (065)

- NOTE: kb-lesson-N ids live in hebrew_progress alongside phrase ids; dashboards/stats (065) counting progress rows should filter them out.
