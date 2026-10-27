CREATE TABLE `host_blacklist` (
	`userId` text(36) NOT NULL,
	`host` text NOT NULL,
	`createdAt` integer NOT NULL,
	PRIMARY KEY(`userId`, `host`)
);
