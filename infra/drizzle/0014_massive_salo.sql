CREATE TABLE `source_icons` (
	`sourceId` text(36) PRIMARY KEY NOT NULL,
	`contentType` text,
	`checkedAt` integer NOT NULL,
	`bytes` blob,
	FOREIGN KEY (`sourceId`) REFERENCES `sources`(`id`) ON UPDATE no action ON DELETE cascade
);
