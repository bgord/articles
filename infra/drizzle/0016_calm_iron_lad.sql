CREATE TABLE `statistics_daily_visits` (
	`userId` text(36) NOT NULL,
	`day` text NOT NULL,
	`visits` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`userId`, `day`)
);
--> statement-breakpoint
CREATE TABLE `statistics_last_app_open` (
	`userId` text(36) PRIMARY KEY NOT NULL,
	`lastAppOpenedAt` integer NOT NULL
);
