# Reject impossible calendar dates in parseDay
Status: done

## Goal
`parseDay` in src/logic/dates.ts accepts rollover dates (2027-02-31, 2027-13-45); reject them.

## Acceptance criteria
- After building the UTC date, reject when year/month/day differ from the parsed parts
- daysUntil/isCalendarDate/isOverdue return null/false for impossible dates; onboarding validation rejects them
- Unit test for the impossible-date case

## Files likely touched
- src/logic/dates.ts, tests/logic.test.ts

## Out of scope
- Any other date logic changes
