CREATE TABLE `article_favorites` (
	`articleId` text(36) PRIMARY KEY NOT NULL,
	`userId` text(36) NOT NULL,
	`addedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `article_favorites_userId_idx` ON `article_favorites` (`userId`);