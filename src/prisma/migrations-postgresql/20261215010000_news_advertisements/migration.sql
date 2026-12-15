BEGIN;

SET LOCAL lock_timeout = '3s';
ALTER TABLE "news" ADD COLUMN "useDefaultAdvertisements" BOOLEAN NOT NULL DEFAULT true;

CREATE TYPE "NewsAdvertisementLayout" AS ENUM ('cover', 'split', 'poster', 'callout');

CREATE TABLE "news_advertisements" (
    "id" TEXT PRIMARY KEY,
    "title" VARCHAR(150) NOT NULL,
    "href" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "layout" "NewsAdvertisementLayout" NOT NULL,
    "visible" BOOLEAN NOT NULL DEFAULT false,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "news_advertisements_visible_href_check" CHECK (NOT "visible" OR "href" <> '')
);

CREATE TABLE "news_advertisement_placements" (
    "newsId" TEXT NOT NULL,
    "advertisementId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    CONSTRAINT "news_advertisement_placements_pkey" PRIMARY KEY ("newsId", "advertisementId"),
    CONSTRAINT "news_advertisement_placements_newsId_fkey"
        FOREIGN KEY ("newsId") REFERENCES "news"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "news_advertisement_placements_advertisementId_fkey"
        FOREIGN KEY ("advertisementId") REFERENCES "news_advertisements"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "news_advertisement_placements_advertisementId_idx"
    ON "news_advertisement_placements"("advertisementId");

CREATE TEMP TABLE legacy_news_ad_lists ON COMMIT DROP AS
WITH settings AS (
    SELECT (SELECT "data" FROM "site_settings" WHERE "id" = 'public') AS data
)
SELECT NULL::text AS "newsId",
    CASE WHEN jsonb_typeof(data -> 'articlePromotions') = 'array'
        THEN data -> 'articlePromotions'
        ELSE $ads$[
          {"title":"Khám phá các dự án di sản","href":"/projects","imageUrl":"/videos/ninh-binh-intro.webp"},
          {"title":"Đăng ký tham dự","href":"/contact?loai=tham-du#contact-form","imageUrl":"https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=600&h=420&q=80"},
          {"title":"Xem chương trình","href":"/forum#timeline","imageUrl":"/images/hef-official-backdrop.jpg"},
          {"title":"Giải thưởng Phát triển Bền vững Chủ động","href":"/awards#hang-muc","imageUrl":"https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=640&h=800&q=80"}
        ]$ads$::jsonb END AS items
FROM settings
UNION ALL
SELECT overrides.key, overrides.value -> 'items'
FROM settings
CROSS JOIN LATERAL jsonb_each(
    CASE WHEN jsonb_typeof(data -> 'articlePromotionOverrides') = 'object'
        THEN data -> 'articlePromotionOverrides' ELSE '{}'::jsonb END
) AS overrides
JOIN "news" ON "news"."id" = overrides.key
WHERE jsonb_typeof(overrides.value -> 'items') = 'array';

UPDATE "news"
SET "useDefaultAdvertisements" = false
FROM legacy_news_ad_lists lists
WHERE "news"."id" = lists."newsId";

CREATE TEMP TABLE legacy_news_ads ON COMMIT DROP AS
WITH fields AS (
    SELECT lists."newsId", (item.ordinality - 1)::int AS position,
        COALESCE(NULLIF(left(btrim(item.value ->> 'title'), 150), ''), 'Quảng cáo') AS title,
        COALESCE(btrim(item.value ->> 'href'), '') AS href,
        COALESCE(item.value ->> 'imageUrl', '') AS "imageUrl",
        COALESCE(item.value ->> 'visible', 'true') <> 'false' AS visible,
        CASE WHEN item.value ->> 'layout' IN ('cover', 'split', 'poster', 'callout')
            THEN item.value ->> 'layout'
            ELSE (ARRAY['cover', 'split', 'poster', 'callout'])[(item.ordinality - 1)::int % 4 + 1]
        END AS layout
    FROM legacy_news_ad_lists lists
    CROSS JOIN LATERAL jsonb_array_elements(lists.items) WITH ORDINALITY AS item
    WHERE jsonb_typeof(item.value) = 'object'
)
SELECT 'ad_' || md5(jsonb_build_array(title, href, "imageUrl", visible AND href <> '', layout)::text) AS id,
    "newsId", position, title, href, "imageUrl", visible AND href <> '' AS visible, layout
FROM fields;

INSERT INTO "news_advertisements" ("id", "title", "href", "imageUrl", "layout", "visible", "isDefault", "createdAt", "updatedAt")
SELECT "id", "title", "href", "imageUrl", "layout"::"NewsAdvertisementLayout", "visible",
    bool_or("newsId" IS NULL),
    CURRENT_TIMESTAMP + COALESCE(min(position) FILTER (WHERE "newsId" IS NULL), 0) * INTERVAL '1 millisecond',
    CURRENT_TIMESTAMP
FROM legacy_news_ads
GROUP BY "id", "title", "href", "imageUrl", "layout", "visible";

INSERT INTO "news_advertisement_placements" ("newsId", "advertisementId", "position")
SELECT "newsId", "id", min(position)
FROM legacy_news_ads
WHERE "newsId" IS NOT NULL
GROUP BY "newsId", "id";

ALTER TABLE "news_advertisements" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "news_advertisement_placements" ENABLE ROW LEVEL SECURITY;

COMMIT;
