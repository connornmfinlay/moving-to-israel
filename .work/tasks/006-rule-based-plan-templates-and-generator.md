# Rule-based plan templates and generator
Status: done

## Goal
Pure function turning profile answers into task templates.

## Acceptance criteria
- Templates grouped by immigration/aliyah, housing, money, healthcare, work, packing/shipping, travel, home-country admin, after arrival
- Rules keyed on aliyah, pets, shipping, family, work/study, city
- Each generated task has category, deadline offset from move date, optional subtasks and links
- Unit tests for several profiles (e.g. aliyah+pets, student alone)

## Files likely touched
- src/plan/templates.ts, src/plan/generate.ts, tests/plan.test.ts

## Out of scope
- Persisting, UI, AI
- Document attachments or vault (never built)
