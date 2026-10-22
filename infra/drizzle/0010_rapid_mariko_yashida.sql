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
CREATE INDEX `newspapers_userId_createdAt_idx` ON `newspapers` (`userId`,`createdAt`);