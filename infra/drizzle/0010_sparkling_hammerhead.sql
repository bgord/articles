ALTER TABLE `articles` ADD `kind` text DEFAULT 'article' NOT NULL;--> statement-breakpoint
UPDATE `articles` SET `kind` = 'video' WHERE `id` IN (
  SELECT `id` FROM (
    SELECT `id`, CASE WHEN `rest` GLOB 'www.*' THEN substr(`rest`, 5) ELSE `rest` END AS `target`
    FROM (SELECT `id`, substr(`url`, instr(`url`, '://') + 3) AS `rest` FROM `articles`)
  )
  WHERE `target` GLOB 'youtu.be/*'
    OR `target` GLOB 'youtube.com/watch'
    OR `target` GLOB 'youtube.com/watch[?#]*'
    OR `target` GLOB 'youtube.com/shorts/*'
    OR `target` GLOB 'youtube.com/live/*'
);