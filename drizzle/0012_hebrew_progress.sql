CREATE TABLE `hebrew_activity` (
	`date` text PRIMARY KEY NOT NULL,
	`reviews` integer DEFAULT 0 NOT NULL,
	`correct` integer DEFAULT 0 NOT NULL,
	`typing_chars` integer DEFAULT 0 NOT NULL,
	`typing_ms` integer DEFAULT 0 NOT NULL,
	`typing_errors` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `hebrew_progress` (
	`item_id` text PRIMARY KEY NOT NULL,
	`box` integer DEFAULT 0 NOT NULL,
	`due_date` text NOT NULL,
	`correct` integer DEFAULT 0 NOT NULL,
	`wrong` integer DEFAULT 0 NOT NULL,
	`last_reviewed_at` text
);
