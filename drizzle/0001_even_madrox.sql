CREATE TABLE `comedians` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`bio` text,
	`imageUrl` text,
	`websiteUrl` text,
	`twitterUrl` text,
	`instagramUrl` text,
	`youtubeUrl` text,
	`tiktokUrl` text,
	`socialScore` int DEFAULT 0,
	`followerCount` int DEFAULT 0,
	`trendingScore` int DEFAULT 0,
	`isVerified` boolean DEFAULT false,
	`isFeatured` boolean DEFAULT false,
	`isUpcoming` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `comedians_id` PRIMARY KEY(`id`),
	CONSTRAINT `comedians_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `eventReminders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`eventId` int NOT NULL,
	`reminderDate` bigint NOT NULL,
	`isSent` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `eventReminders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`description` text,
	`comedianId` int NOT NULL,
	`venueId` int NOT NULL,
	`eventDate` bigint NOT NULL,
	`doorsOpen` bigint,
	`endTime` bigint,
	`ticketUrl` text,
	`ticketProvider` varchar(50),
	`minPrice` decimal(10,2),
	`maxPrice` decimal(10,2),
	`ticketsAvailable` boolean DEFAULT true,
	`isSoldOut` boolean DEFAULT false,
	`imageUrl` text,
	`ageRestriction` varchar(10) DEFAULT '18+',
	`status` enum('scheduled','cancelled','postponed','completed') DEFAULT 'scheduled',
	`isFeatured` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `events_id` PRIMARY KEY(`id`),
	CONSTRAINT `events_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('new_event','reminder','price_drop','sold_out','system') NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`eventId` int,
	`comedianId` int,
	`isRead` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ticketPurchases` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`eventId` int NOT NULL,
	`purchaseDate` bigint NOT NULL,
	`quantity` int DEFAULT 1,
	`totalPrice` decimal(10,2),
	`ticketProvider` varchar(50),
	`confirmationCode` varchar(100),
	`status` enum('pending','confirmed','cancelled','refunded') DEFAULT 'confirmed',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ticketPurchases_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userFollows` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`comedianId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `userFollows_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `venues` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`address` text,
	`city` varchar(100) NOT NULL,
	`state` varchar(100),
	`country` varchar(100) DEFAULT 'USA',
	`postalCode` varchar(20),
	`latitude` decimal(10,7) NOT NULL,
	`longitude` decimal(10,7) NOT NULL,
	`capacity` int,
	`imageUrl` text,
	`websiteUrl` text,
	`phone` varchar(20),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `venues_id` PRIMARY KEY(`id`),
	CONSTRAINT `venues_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `latitude` decimal(10,7);--> statement-breakpoint
ALTER TABLE `users` ADD `longitude` decimal(10,7);--> statement-breakpoint
ALTER TABLE `users` ADD `city` varchar(100);--> statement-breakpoint
ALTER TABLE `users` ADD `state` varchar(100);--> statement-breakpoint
ALTER TABLE `users` ADD `country` varchar(100);--> statement-breakpoint
ALTER TABLE `users` ADD `searchRadius` int DEFAULT 50;--> statement-breakpoint
ALTER TABLE `users` ADD `emailNotifications` boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE `users` ADD `pushNotifications` boolean DEFAULT true;