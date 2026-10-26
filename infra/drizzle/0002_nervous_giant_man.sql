CREATE TABLE `source_feed_probes` (
	`host` text PRIMARY KEY NOT NULL,
	`feedUrl` text,
	`checkedAt` integer NOT NULL
);
