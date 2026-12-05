CREATE TABLE `forum_sessions` (
    `id` VARCHAR(191) NOT NULL,
    `editionYear` INTEGER NULL,
    `title` VARCHAR(255) NOT NULL,
    `subTitle` VARCHAR(255) NOT NULL DEFAULT '',
    `description` TEXT NOT NULL,
    `date` VARCHAR(10) NOT NULL DEFAULT '',
    `timeRange` VARCHAR(100) NOT NULL DEFAULT '',
    `room` VARCHAR(255) NOT NULL DEFAULT '',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `forum_sessions_editionYear_date_idx`(`editionYear`, `date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `_ForumSessionToGuest` (
    `A` VARCHAR(191) NOT NULL,
    `B` INTEGER NOT NULL,

    UNIQUE INDEX `_ForumSessionToGuest_AB_unique`(`A`, `B`),
    INDEX `_ForumSessionToGuest_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `_ForumSessionToGuest`
    ADD CONSTRAINT `_ForumSessionToGuest_A_fkey` FOREIGN KEY (`A`) REFERENCES `forum_sessions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    ADD CONSTRAINT `_ForumSessionToGuest_B_fkey` FOREIGN KEY (`B`) REFERENCES `guests`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
