ALTER TABLE `profile` ADD `hebrew_reminder_enabled` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `hebrew_reminder_time` text DEFAULT '19:00' NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `hebrew_reminder_notification_id` text;