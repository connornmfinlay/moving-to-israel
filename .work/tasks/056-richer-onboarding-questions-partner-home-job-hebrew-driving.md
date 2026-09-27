# Richer onboarding questions: partner, home, job, Hebrew, driving
Status: done

## Goal
The user wants more onboarding options, e.g. moving with a partner. Add questions that change the generated plan.

## Acceptance criteria
- `household` options become: Alone, With a partner, With a partner and children, With children (values 'alone' | 'partner' | 'partner-kids' | 'kids'). The legacy stored value 'family' keeps working and is treated as having children (and no known partner)
- Conditional follow-up, only when a partner is coming: "What's your partner's status?" -> 'also-aliyah' (moving with me / also making aliyah), 'israeli' (Israeli citizen), 'needs-visa' (not eligible for aliyah). Add a `showIf(answers)` (or equivalent) to Question and make onboarding skip hidden questions (and clear/ignore their answers when hidden)
- New questions: current home ('rent' | 'own' | 'family-home'), job situation, only when occupation is work ('job-offer' | 'remote' | 'looking'), Hebrew level ('none' | 'basic' | 'conversational'), driving in Israel (yes/no)
- New nullable profile columns + migration (`npm run db:generate`, registered)
- Plan rules: add derived conditions (hasPartner, hasChildren incl. legacy 'family', partnerStatus, currentHome, jobStatus, hebrewLevel in list, willDrive) in src/plan/templates.ts + generate.ts `matches`
- New templates (realistic titles, categories and offsets; subtasks where useful), e.g.:
  - also-aliyah: include partner in the aliyah application (immigration); needs-visa: research partner visa route with Misrad HaPnim and gather relationship documents (immigration, early); israeli: gather documents to register the relationship with Misrad HaPnim
  - partner: partner hands in notice / plans work in Israel (work)
  - rent: give notice to landlord, end-of-tenancy clean and deposit return; own: decide to sell or let, instruct estate/letting agent, tell mortgage lender and home insurer; family-home: arrange what stays behind
  - job-offer: sign contract and confirm start date; remote: confirm remote work, payroll and tax setup with employer; looking: prepare Israeli-style CV and start job search
  - Hebrew none/basic: sign up for an ulpan (avoid duplicating any existing ulpan template; adjust its rule instead if one exists)
  - driving: get licence details/check code before leaving; convert your driving licence to an Israeli one after arrival
  - existing `household: 'family'` templates (school records, register school) now match hasChildren
- Settings screen (src/components/Settings.tsx) edits the new fields too, with the same conditional visibility
- Tests: question visibility logic, toProfile with new fields, legacy 'family' still generates children tasks, each new rule generates its templates and not otherwise, settings shows partner follow-up only with a partner

## Files likely touched
- src/onboarding/questions.ts, app/onboarding.tsx (only if flow needs the skip logic there), src/plan/templates.ts, src/plan/generate.ts, src/db/schema.ts, drizzle/*, src/components/Settings.tsx, src/ai/snapshot.ts (add new circumstances to the allow-list; no free text), tests/onboarding.test.tsx, tests/plan.test.ts, tests/settings.test.tsx, tests/snapshot.test.ts

## Out of scope
- Visual restyle (tasks 050-055), adding tasks to an existing plan on settings change (task 057)

- NOTE: Legacy household 'family' shows no selected option in Settings (no longer offered); it still generates children tasks until the user picks a new value.
