DROP INDEX `articles_sourceId_idx`;--> statement-breakpoint
CREATE INDEX `articles_sourceId_createdAt_id_idx` ON `articles` (`sourceId`,`createdAt`,`id`);