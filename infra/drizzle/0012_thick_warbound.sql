CREATE TABLE `source_suggestions` (
	`userId` text(36) NOT NULL,
	`host` text NOT NULL,
	`feedUrl` text NOT NULL,
	`read` integer NOT NULL,
	`considered` integer NOT NULL,
	`status` text NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	PRIMARY KEY(`userId`, `host`)
);
