CREATE TABLE `accounts` (
	`id` text PRIMARY KEY NOT NULL,
	`account_id` text NOT NULL,
	`provider_id` text NOT NULL,
	`user_id` text NOT NULL,
	`access_token` text,
	`refresh_token` text,
	`id_token` text,
	`access_token_expires_at` integer,
	`refresh_token_expires_at` integer,
	`scope` text,
	`password` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `accounts_userId_idx` ON `accounts` (`user_id`);--> statement-breakpoint
CREATE TABLE `article_interests` (
	`articleId` text(36) PRIMARY KEY NOT NULL,
	`userId` text(36) NOT NULL,
	`probability` real NOT NULL,
	`modelVersion` integer NOT NULL,
	`predictedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `article_interests_userId_idx` ON `article_interests` (`userId`);--> statement-breakpoint
CREATE TABLE `article_opens` (
	`articleId` text(36) PRIMARY KEY NOT NULL,
	`userId` text(36) NOT NULL,
	`firstOpenedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `article_opens_userId_idx` ON `article_opens` (`userId`);--> statement-breakpoint
CREATE TABLE `articles` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`url` text NOT NULL,
	`title` text,
	`description` text,
	`readingTime` integer,
	`source` text NOT NULL,
	`sourceId` text(36),
	`status` text NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`userId` text(36) NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `articles_userId_status_createdAt_idx` ON `articles` (`userId`,`status`,`createdAt`);--> statement-breakpoint
CREATE INDEX `articles_userId_status_updatedAt_id_idx` ON `articles` (`userId`,`status`,`updatedAt`,`id`);--> statement-breakpoint
CREATE INDEX `articles_userId_url_idx` ON `articles` (`userId`,`url`);--> statement-breakpoint
CREATE INDEX `articles_sourceId_createdAt_id_idx` ON `articles` (`sourceId`,`createdAt`,`id`);--> statement-breakpoint
CREATE TABLE `events` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`correlationId` text NOT NULL,
	`createdAt` integer DEFAULT now NOT NULL,
	`name` text NOT NULL,
	`stream` text NOT NULL,
	`version` integer NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`commit` text NOT NULL,
	`payload` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `stream_idx` ON `events` (`stream`);--> statement-breakpoint
CREATE UNIQUE INDEX `stream_revision_uidx` ON `events` (`stream`,`revision`);--> statement-breakpoint
CREATE TABLE `newspaper_articles` (
	`newspaperId` text(36) NOT NULL,
	`articleId` text(36) NOT NULL,
	PRIMARY KEY(`newspaperId`, `articleId`)
);
--> statement-breakpoint
CREATE INDEX `newspaper_articles_articleId_idx` ON `newspaper_articles` (`articleId`);--> statement-breakpoint
CREATE TABLE `newspapers` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`userId` text(36) NOT NULL,
	`status` text NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `newspapers_userId_createdAt_idx` ON `newspapers` (`userId`,`createdAt`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`expires_at` integer NOT NULL,
	`token` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`ip_address` text,
	`user_agent` text,
	`user_id` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sessions_token_unique` ON `sessions` (`token`);--> statement-breakpoint
CREATE INDEX `sessions_userId_idx` ON `sessions` (`user_id`);--> statement-breakpoint
CREATE TABLE `sources` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`url` text NOT NULL,
	`status` text NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`userId` text(36) NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `sources_userId_status_idx` ON `sources` (`userId`,`status`);--> statement-breakpoint
CREATE INDEX `sources_userId_url_idx` ON `sources` (`userId`,`url`);--> statement-breakpoint
CREATE TABLE `statistics_daily` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`userId` text(36) NOT NULL,
	`day` text NOT NULL,
	`added` integer DEFAULT 0 NOT NULL,
	`opened` integer DEFAULT 0 NOT NULL,
	`read` integer DEFAULT 0 NOT NULL,
	`dismissed` integer DEFAULT 0 NOT NULL,
	`delivered` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `statistics_daily_userId_day_uidx` ON `statistics_daily` (`userId`,`day`);--> statement-breakpoint
CREATE TABLE `title_blacklist` (
	`userId` text(36) NOT NULL,
	`token` text NOT NULL,
	`createdAt` integer NOT NULL,
	PRIMARY KEY(`userId`, `token`)
);
--> statement-breakpoint
CREATE TABLE `user_preferences` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`userId` text(36) NOT NULL,
	`preference` text(2) NOT NULL,
	`value` text NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_preferences_userId_preference_uidx` ON `user_preferences` (`userId`,`preference`);--> statement-breakpoint
CREATE INDEX `user_preferences_userId_idx` ON `user_preferences` (`userId`);--> statement-breakpoint
CREATE INDEX `user_preferences_preference_idx` ON `user_preferences` (`preference`);--> statement-breakpoint
CREATE TABLE `user_profile_avatars` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`userId` text(36) NOT NULL,
	`key` text NOT NULL,
	`etag` text NOT NULL,
	`createdAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `user_profile_avatars_userId_idx` ON `user_profile_avatars` (`userId`);--> statement-breakpoint
CREATE UNIQUE INDEX `user_profile_avatars_userId_uniq` ON `user_profile_avatars` (`userId`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`email_verified` integer NOT NULL,
	`image` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE TABLE `verifications` (
	`id` text PRIMARY KEY NOT NULL,
	`identifier` text NOT NULL,
	`value` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
CREATE TABLE `weekly_summaries` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`userId` text(36) NOT NULL,
	`weekIsoId` text NOT NULL,
	`status` text NOT NULL,
	`createdAt` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `weekly_summaries_userId_weekIsoId_uidx` ON `weekly_summaries` (`userId`,`weekIsoId`);