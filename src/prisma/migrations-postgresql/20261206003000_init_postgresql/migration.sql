-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "NewsStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "PartnerCategory" AS ENUM ('STEERING', 'HOSTING', 'ORGANIZING', 'COMPANION', 'STRATEGIC', 'MEDIA');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('PLANNING', 'OPERATIONAL', 'EXPANDING', 'COMPLETED');

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'MANAGER');

-- CreateTable
CREATE TABLE "awards" (
    "id" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "theme" VARCHAR(255) NOT NULL,
    "nominationDeadline" TIMESTAMP(3) NOT NULL,
    "rulesUrl" VARCHAR(255),
    "isOpen" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "awards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "award_categories" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(150) NOT NULL,

    CONSTRAINT "award_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "award_nominations" (
    "id" TEXT NOT NULL,
    "categoryName" VARCHAR(255) NOT NULL,
    "applicantName" VARCHAR(150) NOT NULL,
    "applicantOrg" VARCHAR(255) NOT NULL,
    "email" VARCHAR(191) NOT NULL,
    "phone" VARCHAR(50) NOT NULL,
    "projectName" VARCHAR(255) NOT NULL,
    "dossierUrl" VARCHAR(255),
    "status" VARCHAR(50) NOT NULL DEFAULT 'SUBMITTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "award_nominations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contact_submissions" (
    "id" TEXT NOT NULL,
    "trackingCode" VARCHAR(40) NOT NULL,
    "requestType" VARCHAR(150) NOT NULL,
    "fullName" VARCHAR(150) NOT NULL,
    "organization" VARCHAR(200) NOT NULL,
    "position" VARCHAR(150),
    "email" VARCHAR(191) NOT NULL,
    "phone" VARCHAR(40) NOT NULL,
    "message" TEXT NOT NULL,
    "consentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMP(3),

    CONSTRAINT "contact_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forum_sessions" (
    "id" TEXT NOT NULL,
    "editionYear" INTEGER,
    "title" VARCHAR(255) NOT NULL,
    "subTitle" VARCHAR(255) NOT NULL DEFAULT '',
    "description" TEXT NOT NULL,
    "date" VARCHAR(10) NOT NULL DEFAULT '',
    "timeRange" VARCHAR(100) NOT NULL DEFAULT '',
    "room" VARCHAR(255) NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "forum_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "guests" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "title" VARCHAR(200),
    "organization" VARCHAR(200),
    "avatar" VARCHAR(255),
    "quote" TEXT,

    CONSTRAINT "guests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categories" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "news" (
    "id" TEXT NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "excerpt" TEXT NOT NULL,
    "coverImageUrl" VARCHAR(255),
    "authorName" VARCHAR(150),
    "authorTitle" VARCHAR(150),
    "categoryId" INTEGER NOT NULL,
    "status" "NewsStatus" NOT NULL DEFAULT 'DRAFT',
    "readingTimeMinutes" INTEGER NOT NULL DEFAULT 5,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "news_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "news_contents" (
    "id" TEXT NOT NULL,
    "newsId" TEXT NOT NULL,
    "contentJson" JSONB NOT NULL,
    "contentHtml" TEXT NOT NULL,
    "tableOfContents" JSONB,
    "footnotes" JSONB,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "news_contents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pages" (
    "id" TEXT NOT NULL,
    "slug" VARCHAR(150) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "title" VARCHAR(255),
    "description" TEXT,
    "props" JSONB,
    "seoProps" JSONB,
    "sortOrder" INTEGER,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organizations" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "shortName" VARCHAR(100),
    "category" "PartnerCategory" NOT NULL,
    "logoUrl" VARCHAR(255) NOT NULL,
    "websiteUrl" VARCHAR(255),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_categories" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,

    CONSTRAINT "project_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projects" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "slug" VARCHAR(255) NOT NULL,
    "location" VARCHAR(150) NOT NULL,
    "categoryId" INTEGER NOT NULL,
    "status" VARCHAR(50) NOT NULL DEFAULT 'Đang vận hành',
    "description" TEXT NOT NULL,
    "highlights" JSONB,
    "thumbnailUrl" VARCHAR(255),
    "galleryUrls" JSONB,
    "annualRevenue" VARCHAR(100),
    "jobsCreated" INTEGER NOT NULL DEFAULT 0,
    "conservationFundShare" VARCHAR(50),
    "ownerOrg" VARCHAR(255),
    "websiteUrl" VARCHAR(255),
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_settings" (
    "id" VARCHAR(40) NOT NULL,
    "data" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "site_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" VARCHAR(191) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "passwordHash" VARCHAR(255),
    "role" "Role" NOT NULL DEFAULT 'MANAGER',
    "disabledAt" TIMESTAMP(3),
    "organization" VARCHAR(255),
    "avatarUrl" VARCHAR(255),
    "bio" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cms_sessions" (
    "tokenHash" CHAR(64) NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cms_sessions_pkey" PRIMARY KEY ("tokenHash")
);

-- CreateTable
CREATE TABLE "_AwardToAwardCategory" (
    "A" TEXT NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_AwardToAwardCategory_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_ForumSessionToGuest" (
    "A" TEXT NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_ForumSessionToGuest_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "awards_year_key" ON "awards"("year");

-- CreateIndex
CREATE UNIQUE INDEX "award_categories_name_key" ON "award_categories"("name");

-- CreateIndex
CREATE UNIQUE INDEX "contact_submissions_trackingCode_key" ON "contact_submissions"("trackingCode");

-- CreateIndex
CREATE INDEX "contact_submissions_receivedAt_idx" ON "contact_submissions"("receivedAt");

-- CreateIndex
CREATE INDEX "forum_sessions_editionYear_date_idx" ON "forum_sessions"("editionYear", "date");

-- CreateIndex
CREATE UNIQUE INDEX "news_slug_key" ON "news"("slug");

-- CreateIndex
CREATE INDEX "news_slug_idx" ON "news"("slug");

-- CreateIndex
CREATE INDEX "news_categoryId_idx" ON "news"("categoryId");

-- CreateIndex
CREATE INDEX "news_status_publishedAt_idx" ON "news"("status", "publishedAt");

-- CreateIndex
CREATE UNIQUE INDEX "news_contents_newsId_key" ON "news_contents"("newsId");

-- CreateIndex
CREATE UNIQUE INDEX "pages_slug_key" ON "pages"("slug");

-- CreateIndex
CREATE INDEX "pages_slug_idx" ON "pages"("slug");

-- CreateIndex
CREATE INDEX "pages_isPublished_idx" ON "pages"("isPublished");

-- CreateIndex
CREATE INDEX "organizations_category_idx" ON "organizations"("category");

-- CreateIndex
CREATE UNIQUE INDEX "projects_slug_key" ON "projects"("slug");

-- CreateIndex
CREATE INDEX "projects_slug_idx" ON "projects"("slug");

-- CreateIndex
CREATE INDEX "projects_categoryId_idx" ON "projects"("categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "cms_sessions_userId_idx" ON "cms_sessions"("userId");

-- CreateIndex
CREATE INDEX "cms_sessions_expiresAt_idx" ON "cms_sessions"("expiresAt");

-- CreateIndex
CREATE INDEX "_AwardToAwardCategory_B_index" ON "_AwardToAwardCategory"("B");

-- CreateIndex
CREATE INDEX "_ForumSessionToGuest_B_index" ON "_ForumSessionToGuest"("B");

-- AddForeignKey
ALTER TABLE "news" ADD CONSTRAINT "news_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "news_contents" ADD CONSTRAINT "news_contents_newsId_fkey" FOREIGN KEY ("newsId") REFERENCES "news"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "project_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cms_sessions" ADD CONSTRAINT "cms_sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AwardToAwardCategory" ADD CONSTRAINT "_AwardToAwardCategory_A_fkey" FOREIGN KEY ("A") REFERENCES "awards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AwardToAwardCategory" ADD CONSTRAINT "_AwardToAwardCategory_B_fkey" FOREIGN KEY ("B") REFERENCES "award_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ForumSessionToGuest" ADD CONSTRAINT "_ForumSessionToGuest_A_fkey" FOREIGN KEY ("A") REFERENCES "forum_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ForumSessionToGuest" ADD CONSTRAINT "_ForumSessionToGuest_B_fkey" FOREIGN KEY ("B") REFERENCES "guests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
