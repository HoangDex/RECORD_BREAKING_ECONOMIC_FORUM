BEGIN;

LOCK TABLE "news" IN SHARE ROW EXCLUSIVE MODE;

CREATE TABLE "news_slugs" (
    "slug" VARCHAR(255) NOT NULL,
    "newsId" TEXT NOT NULL,
    CONSTRAINT "news_slugs_pkey" PRIMARY KEY ("slug")
);

CREATE INDEX "news_slugs_newsId_idx" ON "news_slugs"("newsId");
ALTER TABLE "news_slugs" ADD CONSTRAINT "news_slugs_newsId_fkey"
    FOREIGN KEY ("newsId") REFERENCES "news"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "news_slugs" ("slug", "newsId")
SELECT "slug", "id" FROM "news";

DO $$
DECLARE
    article RECORD;
    title_slug TEXT;
    candidate TEXT;
    suffix TEXT;
    occurrence INTEGER;
BEGIN
    FOR article IN SELECT "id", "title", "slug" FROM "news" ORDER BY "createdAt", "id" LOOP
        title_slug := trim(both '-' from regexp_replace(
            lower(translate(regexp_replace(normalize(article."title", NFD), U&'[\0300-\036f]', '', 'g'), 'đĐ', 'dd') COLLATE "C"),
            '[^a-z0-9]+', '-', 'g'
        ));
        title_slug := coalesce(nullif(title_slug, ''), 'bai-viet');
        occurrence := 1;
        LOOP
            suffix := CASE WHEN occurrence = 1 THEN '' ELSE '-' || occurrence END;
            candidate := rtrim(left(title_slug, 255 - length(suffix)), '-') || suffix;
            EXIT WHEN NOT EXISTS (
                SELECT 1 FROM "news_slugs" AS reserved
                WHERE lower(reserved."slug") = candidate AND reserved."newsId" <> article."id"
            );
            occurrence := occurrence + 1;
        END LOOP;

        INSERT INTO "news_slugs" ("slug", "newsId") VALUES (candidate, article."id")
        ON CONFLICT ("slug") DO NOTHING;

        IF article."slug" <> candidate THEN
            UPDATE "news" SET "slug" = candidate WHERE "id" = article."id";
        END IF;
    END LOOP;
END $$;

COMMIT;
