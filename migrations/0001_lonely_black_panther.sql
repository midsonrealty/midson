PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_lead` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`call_id` text,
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
INSERT INTO `__new_lead`("id", "call_id", "locale", "name", "phone", "email", "interest", "area", "budget", "timeline", "summary", "ended_reason", "started_at", "ended_at", "created_at") SELECT "id", "call_id", "locale", "name", "phone", "email", "interest", "area", "budget", "timeline", "summary", "ended_reason", "started_at", "ended_at", "created_at" FROM `lead`;--> statement-breakpoint
DROP TABLE `lead`;--> statement-breakpoint
ALTER TABLE `__new_lead` RENAME TO `lead`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `lead_call_id_unique` ON `lead` (`call_id`);