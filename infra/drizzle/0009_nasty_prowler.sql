ALTER TABLE `newspaper_articles` ADD `inclusion` text;--> statement-breakpoint
ALTER TABLE `newspapers` ADD `reason` text;--> statement-breakpoint
UPDATE `newspapers` SET `reason` = 'newspaper.failed' WHERE `status` = 'failed';--> statement-breakpoint
UPDATE `newspaper_articles` SET `inclusion` = CASE
  WHEN `articleId` IN (
    SELECT `included`.`value` FROM `events`, json_each(`events`.`payload`, '$.articleIds') AS `included`
    WHERE `events`.`name` = 'NEWSPAPER_SENT_EVENT'
      AND json_extract(`events`.`payload`, '$.newspaperId') = `newspaper_articles`.`newspaperId`
  ) THEN 'included'
  ELSE 'skipped'
END
WHERE `newspaperId` IN (SELECT `id` FROM `newspapers` WHERE `status` = 'sent');