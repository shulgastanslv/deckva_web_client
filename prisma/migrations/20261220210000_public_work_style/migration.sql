ALTER TABLE "PublicWork" ADD COLUMN IF NOT EXISTS "style" TEXT;

UPDATE "PublicWork"
SET "style" = substring(details from 'style=([^\n\r]+)')
WHERE "style" IS NULL
  AND details IS NOT NULL
  AND details ~ 'style=';

UPDATE "PublicWork"
SET "style" = NULL
WHERE lower(trim("style")) IN ('auto', '');
