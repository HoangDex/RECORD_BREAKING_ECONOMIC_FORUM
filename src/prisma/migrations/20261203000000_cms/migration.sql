-- AlterTable
ALTER TABLE `pages` ADD COLUMN `description` TEXT NULL,
    ADD COLUMN `seoProps` JSON NULL,
    ADD COLUMN `sortOrder` INTEGER NULL,
    ADD COLUMN `title` VARCHAR(255) NULL;

-- AlterTable
ALTER TABLE `users` MODIFY `role` ENUM('ADMIN', 'EDITOR') NOT NULL DEFAULT 'EDITOR';

-- CreateTable
CREATE TABLE `award_categories` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(150) NOT NULL,

    UNIQUE INDEX `award_categories_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `contact_submissions` (
    `id` VARCHAR(191) NOT NULL,
    `trackingCode` VARCHAR(40) NOT NULL,
    `requestType` VARCHAR(150) NOT NULL,
    `fullName` VARCHAR(150) NOT NULL,
    `organization` VARCHAR(200) NOT NULL,
    `position` VARCHAR(150) NULL,
    `email` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(40) NOT NULL,
    `message` TEXT NOT NULL,
    `consentAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `receivedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `processedAt` DATETIME(3) NULL,

    UNIQUE INDEX `contact_submissions_trackingCode_key`(`trackingCode`),
    INDEX `contact_submissions_receivedAt_idx`(`receivedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `site_settings` (
    `id` VARCHAR(40) NOT NULL,
    `data` JSON NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cms_sessions` (
    `tokenHash` CHAR(64) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `cms_sessions_userId_idx`(`userId`),
    INDEX `cms_sessions_expiresAt_idx`(`expiresAt`),
    PRIMARY KEY (`tokenHash`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_AwardToAwardCategory` (
    `A` VARCHAR(191) NOT NULL,
    `B` INTEGER NOT NULL,

    UNIQUE INDEX `_AwardToAwardCategory_AB_unique`(`A`, `B`),
    INDEX `_AwardToAwardCategory_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `cms_sessions` ADD CONSTRAINT `cms_sessions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_AwardToAwardCategory` ADD CONSTRAINT `_AwardToAwardCategory_A_fkey` FOREIGN KEY (`A`) REFERENCES `awards`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_AwardToAwardCategory` ADD CONSTRAINT `_AwardToAwardCategory_B_fkey` FOREIGN KEY (`B`) REFERENCES `award_categories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
