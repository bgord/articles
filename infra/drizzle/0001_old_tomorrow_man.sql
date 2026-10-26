CREATE TABLE `source_crawl_failures` (
	`sourceId` text(36) PRIMARY KEY NOT NULL,
	`failingSince` integer NOT NULL,
	`lastFailedAt` integer NOT NULL,
	`lastCorrelationId` text NOT NULL,
	`lastError` text NOT NULL
);
