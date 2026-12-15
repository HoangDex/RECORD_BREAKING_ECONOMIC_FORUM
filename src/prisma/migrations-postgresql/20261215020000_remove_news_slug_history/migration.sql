BEGIN;

SET LOCAL lock_timeout = '3s';

-- Some development databases ran the retired slug-history migration.
-- Keep the slug stored on each news row as its canonical path.
DROP TABLE IF EXISTS "news_slugs";

COMMIT;
