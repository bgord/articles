PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_articles` (
	`id` text(36) PRIMARY KEY NOT NULL,
	`url` text NOT NULL,
	`host` text NOT NULL,
	`commentsUrl` text,
	`title` text,
	`description` text,
	`readingTime` integer,
	`kind` text DEFAULT 'article' NOT NULL,
	`source` text NOT NULL,
	`sourceId` text(36),
	`status` text NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`userId` text(36) NOT NULL,
	`reservedBy` text(36),
	`reservedAt` integer,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_articles` (`id`, `url`, `host`, `commentsUrl`, `title`, `description`, `readingTime`, `kind`, `source`, `sourceId`, `status`, `revision`, `userId`, `reservedBy`, `reservedAt`, `createdAt`, `updatedAt`)
SELECT `id`, `url`, CASE WHEN `h` GLOB 'www.*' THEN substr(`h`, 5) ELSE `h` END, `commentsUrl`, `title`, `description`, `readingTime`, `kind`, `source`, `sourceId`, `status`, `revision`, `userId`, `reservedBy`, `reservedAt`, `createdAt`, `updatedAt`
FROM (
  SELECT *, lower(CASE WHEN instr(`a`, ':') > 0 THEN substr(`a`, 1, instr(`a`, ':') - 1) ELSE `a` END) AS `h`
  FROM (
    SELECT *, CASE WHEN instr(`r`, '@') > 0 THEN substr(`r`, instr(`r`, '@') + 1) ELSE `r` END AS `a`
    FROM (
      SELECT *, substr(`s`, 1, min(
        CASE WHEN instr(`s`, '/') > 0 THEN instr(`s`, '/') - 1 ELSE length(`s`) END,
        CASE WHEN instr(`s`, '?') > 0 THEN instr(`s`, '?') - 1 ELSE length(`s`) END,
        CASE WHEN instr(`s`, '#') > 0 THEN instr(`s`, '#') - 1 ELSE length(`s`) END
      )) AS `r`
      FROM (SELECT *, substr(`url`, instr(`url`, '://') + 3) AS `s` FROM `articles`)
    )
  )
);
--> statement-breakpoint
DROP TABLE `articles`;--> statement-breakpoint
ALTER TABLE `__new_articles` RENAME TO `articles`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `articles_userId_status_createdAt_idx` ON `articles` (`userId`,`status`,`createdAt`);--> statement-breakpoint
CREATE INDEX `articles_userId_status_updatedAt_id_idx` ON `articles` (`userId`,`status`,`updatedAt`,`id`);--> statement-breakpoint
CREATE INDEX `articles_userId_url_idx` ON `articles` (`userId`,`url`);--> statement-breakpoint
CREATE INDEX `articles_sourceId_createdAt_id_idx` ON `articles` (`sourceId`,`createdAt`,`id`);
--> statement-breakpoint
CREATE INDEX `articles_userId_sourceId_host_status_idx` ON `articles` (`userId`,`sourceId`,`host`,`status`);