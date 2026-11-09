CREATE TABLE `statistics_last_app_open` (
	`userId` text(36) PRIMARY KEY NOT NULL,
	`lastAppOpenedAt` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `statistics_daily` ADD `visits` integer DEFAULT 0 NOT NULL;