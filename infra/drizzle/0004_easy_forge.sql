CREATE TABLE `article_clickbaits` (
	`articleId` text(36) PRIMARY KEY NOT NULL,
	`userId` text(36) NOT NULL,
	`clickbait` integer NOT NULL,
	`assessedAt` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `article_clickbaits_userId_idx` ON `article_clickbaits` (`userId`);