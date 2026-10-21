CREATE TABLE `title_blacklist` (
	`userId` text(36) NOT NULL,
	`token` text NOT NULL,
	`createdAt` integer NOT NULL,
	PRIMARY KEY(`userId`, `token`)
);
