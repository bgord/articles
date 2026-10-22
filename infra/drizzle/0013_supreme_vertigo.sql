CREATE TABLE `article_interests` (
	`articleId` text(36) PRIMARY KEY NOT NULL,
	`userId` text(36) NOT NULL,
	`probability` real NOT NULL,
	`modelVersion` integer NOT NULL,
	`predictedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `article_interests_userId_idx` ON `article_interests` (`userId`);