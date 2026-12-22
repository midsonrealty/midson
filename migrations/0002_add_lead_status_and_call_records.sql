CREATE TABLE `sign_in_attempt` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`address` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `sign_in_attempt_address_index` ON `sign_in_attempt` (`address`);--> statement-breakpoint
ALTER TABLE `lead` ADD `transcript` text;--> statement-breakpoint
ALTER TABLE `lead` ADD `recording_url` text;--> statement-breakpoint
ALTER TABLE `lead` ADD `status` text DEFAULT 'new' NOT NULL;--> statement-breakpoint
ALTER TABLE `lead` ADD `contacted_at` integer;