CREATE TABLE `article_opens` (
	`articleId` text(36) PRIMARY KEY NOT NULL,
	`userId` text(36) NOT NULL,
	`firstOpenedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `article_opens_userId_idx` ON `article_opens` (`userId`);