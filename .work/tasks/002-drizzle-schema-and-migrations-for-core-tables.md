# Drizzle schema and migrations for core tables
Status: done

## Goal
Set up expo-sqlite + Drizzle with tables: profile, tasks, subtasks, milestones, bucket_items.

## Acceptance criteria
- Typed schema and generated SQL migration exist
- Tasks have category, deadline, notes, links (text/JSON), reminder_at, done
- No attachment/document columns
- Migration applies on in-memory SQLite in a test

## Files likely touched
- src/db/schema.ts, src/db/client.ts, drizzle/, drizzle.config.ts, tests/db.test.ts, package.json

## Out of scope
- Repositories, UI
- Document attachments or vault (never built)
