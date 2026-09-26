CREATE TABLE `budget_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`category` text NOT NULL,
	`estimate` integer DEFAULT 0 NOT NULL,
	`spent` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE `profile` ADD `budget_target` integer;