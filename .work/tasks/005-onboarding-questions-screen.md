# Onboarding questions screen
Status: done

## Goal
Multi-step onboarding collecting answers and saving profile.

## Acceptance criteria
- Asks: moving date, where from, destination city, work/study, making aliyah, pets, shipping, alone/with family
- Answers saved via profile repo
- Validation: date required
- Shown on first launch only

## Files likely touched
- app/onboarding.tsx, app/_layout.tsx, src/onboarding/questions.ts, tests/onboarding.test.tsx

## Out of scope
- Plan generation, styling polish
- Document attachments or vault (never built)

- NOTE: Added 7 nullable profile columns + migration 0001 (schema had only name/moveDate), getDatabase() memo in client.ts, jest testMatch now includes .tsx. Onboarding saves name ''; a name question could be added later. isCalendarDate accepts overflow dates like 2027-02-31.
