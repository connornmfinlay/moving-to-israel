import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import type { PlaceCategory } from './placeCategories';
import type { CurrentHome, HebrewLevel, Household, JobStatus, Occupation, PartnerStatus } from './profileOptions';

// Calendar dates use YYYY-MM-DD; reminder timestamps use UTC ISO 8601 strings.
export const profile = sqliteTable('profile', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  moveDate: text('move_date'),
  movingFrom: text('moving_from'),
  destinationCity: text('destination_city'),
  occupation: text('occupation').$type<Occupation>(),
  makingAliyah: integer('making_aliyah', { mode: 'boolean' }),
  hasPets: integer('has_pets', { mode: 'boolean' }),
  shipping: integer('shipping', { mode: 'boolean' }),
  household: text('household').$type<Household>(),
  partnerStatus: text('partner_status').$type<PartnerStatus>(),
  currentHome: text('current_home').$type<CurrentHome>(),
  jobStatus: text('job_status').$type<JobStatus>(),
  hebrewLevel: text('hebrew_level').$type<HebrewLevel>(),
  willDrive: integer('will_drive', { mode: 'boolean' }),
  budgetTarget: integer('budget_target'),
  // Ids of the scheduled milestone notifications, so a move-date change can cancel them.
  milestoneNotificationIds: text('milestone_notification_ids', { mode: 'json' }).$type<string[]>().notNull().default([]),
  hebrewReminderEnabled: integer('hebrew_reminder_enabled', { mode: 'boolean' }).notNull().default(false),
  /** Local HH:MM for the daily Hebrew practice reminder. */
  hebrewReminderTime: text('hebrew_reminder_time').notNull().default('19:00'),
  hebrewReminderNotificationId: text('hebrew_reminder_notification_id'),
});

export const tasks = sqliteTable('tasks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  category: text('category').notNull(),
  deadline: text('deadline'),
  notes: text('notes'),
  links: text('links', { mode: 'json' }).$type<string[]>().notNull().default([]),
  reminderAt: text('reminder_at'),
  reminderNotificationId: text('reminder_notification_id'),
  done: integer('done', { mode: 'boolean' }).notNull().default(false),
});

export const subtasks = sqliteTable('subtasks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  taskId: integer('task_id').notNull().references(() => tasks.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  done: integer('done', { mode: 'boolean' }).notNull().default(false),
});

export const milestones = sqliteTable('milestones', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  date: text('date'),
  done: integer('done', { mode: 'boolean' }).notNull().default(false),
});

export const bucketItems = sqliteTable('bucket_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  category: text('category').notNull().default('wishes'),
  notes: text('notes'),
  done: integer('done', { mode: 'boolean' }).notNull().default(false),
  // Local file:// uri in the app document directory; never uploaded or sent to the AI.
  photoUri: text('photo_uri'),
});

// Budget amounts are whole currency units.
type BudgetCategory =
  | 'flights' | 'deposits' | 'rent' | 'shipping' | 'temporary-accommodation' | 'furniture'
  | 'living-costs' | 'other';

export const budgetItems = sqliteTable('budget_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  category: text('category').$type<BudgetCategory>().notNull(),
  estimate: integer('estimate').notNull().default(0),
  spent: integer('spent').notNull().default(0),
});

export const places = sqliteTable('places', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  category: text('category').$type<PlaceCategory>().notNull(),
  latitude: real('latitude').notNull(),
  longitude: real('longitude').notNull(),
  notes: text('notes'),
  // Local file:// uri in the app document directory; never uploaded or sent to the AI.
  photoUri: text('photo_uri'),
});

export const journalEntries = sqliteTable('journal_entries', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  date: text('date').notNull(),
  title: text('title').notNull(),
  body: text('body'),
});

// Hebrew phrases marked as learned; phrase ids come from src/hebrew/phrases.ts.
export const hebrewLearned = sqliteTable('hebrew_learned', {
  phraseId: text('phrase_id').primaryKey(),
  learnedAt: text('learned_at').notNull(),
});

// Spaced-repetition state per Hebrew item (Leitner box 0-5); scheduling lives in src/logic/srs.ts.
export const hebrewProgress = sqliteTable('hebrew_progress', {
  itemId: text('item_id').primaryKey(),
  box: integer('box').notNull().default(0),
  dueDate: text('due_date').notNull(),
  correct: integer('correct').notNull().default(0),
  wrong: integer('wrong').notNull().default(0),
  lastReviewedAt: text('last_reviewed_at'),
});

// Daily Hebrew practice totals (YYYY-MM-DD), used for streaks.
export const hebrewActivity = sqliteTable('hebrew_activity', {
  date: text('date').primaryKey(),
  reviews: integer('reviews').notNull().default(0),
  correct: integer('correct').notNull().default(0),
  typingChars: integer('typing_chars').notNull().default(0),
  typingMs: integer('typing_ms').notNull().default(0),
  typingErrors: integer('typing_errors').notNull().default(0),
});

// First 100 Days adventures; titles are seeded from src/settling/adventures.ts.
export const adventures = sqliteTable('adventures', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  done: integer('done', { mode: 'boolean' }).notNull().default(false),
  doneAt: text('done_at'),
});
