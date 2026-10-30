ALTER TABLE `newspapers` ADD `reason` text;--> statement-breakpoint
UPDATE `newspapers` SET `reason` = 'newspaper.failed' WHERE `status` = 'failed';