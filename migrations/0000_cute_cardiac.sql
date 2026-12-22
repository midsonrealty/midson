CREATE TABLE `lead` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`call_id` text NOT NULL,
	`locale` text,
	`name` text,
	`phone` text,
	`email` text,
	`interest` text,
	`area` text,
	`budget` text,
	`timeline` text,
	`summary` text,
	`ended_reason` text,
	`started_at` text,
	`ended_at` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `lead_call_id_unique` ON `lead` (`call_id`);