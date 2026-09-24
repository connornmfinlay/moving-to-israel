# Repositories for profile, tasks, subtasks, milestones, bucket
Status: done

## Goal
Typed CRUD functions over the DB.

## Acceptance criteria
- create/list/update/delete per entity
- Toggle task done; subtasks by task id
- Tests against in-memory SQLite pass

## Files likely touched
- src/db/repos/*.ts, tests/repos.test.ts

## Out of scope
- UI, plan generation
- Document attachments or vault (never built)
