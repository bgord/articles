CREATE TABLE `source_icons` (
	`sourceId` text(36) PRIMARY KEY NOT NULL,
	`bytes` blob,
	`contentType` text,
	`checkedAt` integer NOT NULL,
	FOREIGN KEY (`sourceId`) REFERENCES `sources`(`id`) ON UPDATE no action ON DELETE cascade
);
