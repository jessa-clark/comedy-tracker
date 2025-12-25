CREATE TABLE `comedianProfileEdits` (
	`id` int AUTO_INCREMENT NOT NULL,
	`comedianId` int NOT NULL,
	`userId` int NOT NULL,
	`fieldName` varchar(100) NOT NULL,
	`oldValue` text,
	`newValue` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `comedianProfileEdits_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `profileClaimRequests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`comedianId` int NOT NULL,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`verificationMethod` varchar(50),
	`verificationProof` text,
	`verificationNotes` text,
	`contactEmail` varchar(320),
	`contactPhone` varchar(20),
	`managementCompany` varchar(255),
	`reviewedBy` int,
	`reviewedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `profileClaimRequests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `comedians` ADD `podcastAppleUrl` text;--> statement-breakpoint
ALTER TABLE `comedians` ADD `podcastSpotifyUrl` text;--> statement-breakpoint
ALTER TABLE `comedians` ADD `podcastRssUrl` text;--> statement-breakpoint
ALTER TABLE `comedians` ADD `podcastDescription` text;--> statement-breakpoint
ALTER TABLE `comedians` ADD `books` text;--> statement-breakpoint
ALTER TABLE `comedians` ADD `patreonUrl` text;--> statement-breakpoint
ALTER TABLE `comedians` ADD `coursesUrl` text;--> statement-breakpoint
ALTER TABLE `comedians` ADD `actingCredits` text;--> statement-breakpoint
ALTER TABLE `comedians` ADD `writingCredits` text;--> statement-breakpoint
ALTER TABLE `comedians` ADD `ownerId` int;--> statement-breakpoint
ALTER TABLE `comedians` ADD `isClaimedProfile` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `comedians` ADD `claimVerifiedAt` timestamp;--> statement-breakpoint
ALTER TABLE `comedians` ADD `profileCompleteness` int DEFAULT 0;