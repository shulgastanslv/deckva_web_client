-- Infinity canvases only: Template table, drop Slide/Folder/ratio/size columns,
-- ProjectRevision.slides → canvasJSON, GenerationEvent.slidesCount/aspectRatio → frameCount.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ── Template ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS "Template" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "canvasJSON" JSONB NOT NULL,
    "thumbnail" TEXT,
    "category" TEXT,
    "description" TEXT,
    "status" "CommunityStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "sourceProjectId" TEXT,
    "authorId" TEXT NOT NULL,

    CONSTRAINT "Template_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Template_sourceProjectId_key" ON "Template"("sourceProjectId");
CREATE INDEX IF NOT EXISTS "Template_status_publishedAt_idx" ON "Template"("status", "publishedAt");
CREATE INDEX IF NOT EXISTS "Template_category_status_idx" ON "Template"("category", "status");
CREATE INDEX IF NOT EXISTS "Template_authorId_idx" ON "Template"("authorId");

DO $$ BEGIN
  ALTER TABLE "Template" ADD CONSTRAINT "Template_authorId_fkey"
    FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Drop legacy size columns if an earlier draft of this migration created them
ALTER TABLE "Template" DROP COLUMN IF EXISTS "aspectRatio";
ALTER TABLE "Template" DROP COLUMN IF EXISTS "width";
ALTER TABLE "Template" DROP COLUMN IF EXISTS "height";

-- ── Backfill Project.canvasJSON from Slide rows (while Slide still exists) ─
DO $$ BEGIN
  IF to_regclass('"Slide"') IS NOT NULL THEN
    UPDATE "Project" p
    SET "canvasJSON" = s."canvasJSON"
    FROM "Slide" s
    WHERE s."projectId" = p.id
      AND s."order" = 0
      AND (
        p."canvasJSON" IS NULL
        OR jsonb_typeof(p."canvasJSON"->'objects') IS DISTINCT FROM 'array'
        OR jsonb_array_length(COALESCE(p."canvasJSON"->'objects', '[]'::jsonb)) = 0
      );
  END IF;
END $$;

-- Multi-slide → infinity frames
DO $$
DECLARE
  r RECORD;
  slide_rec RECORD;
  objects jsonb;
  frame_obj jsonb;
  obj jsonb;
  offset_x double precision;
  i int;
  frame_w constant int := 1080;
  frame_h constant int := 1350;
  gap constant int := 80;
  slide_count int;
BEGIN
  IF to_regclass('"Slide"') IS NULL THEN
    RETURN;
  END IF;

  FOR r IN
    SELECT p.id
    FROM "Project" p
    INNER JOIN "Slide" s ON s."projectId" = p.id
    WHERE COALESCE(p."canvasJSON"->>'format', '') IS DISTINCT FROM 'infinity'
       OR jsonb_array_length(COALESCE(p."canvasJSON"->'objects', '[]'::jsonb)) = 0
    GROUP BY p.id
    HAVING COUNT(s.id) > 1
  LOOP
    SELECT COUNT(*)::int INTO slide_count FROM "Slide" WHERE "projectId" = r.id;
    IF slide_count <= 1 THEN
      CONTINUE;
    END IF;

    objects := '[]'::jsonb;
    i := 0;
    FOR slide_rec IN
      SELECT "canvasJSON", "order"
      FROM "Slide"
      WHERE "projectId" = r.id
      ORDER BY "order" ASC
    LOOP
      offset_x := i * (frame_w + gap);
      frame_obj := jsonb_build_object(
        'type', 'Rect',
        'version', '6.0.0',
        'left', offset_x,
        'top', 0,
        'width', frame_w,
        'height', frame_h,
        'fill', '#ffffff',
        'stroke', '#e5e5e5',
        'strokeWidth', 1,
        'name', 'frame',
        'infinityKind', 'frame',
        'infinityObjectId', 'legacy_frame_' || (i + 1)::text
      );
      objects := objects || jsonb_build_array(frame_obj);

      IF slide_rec."canvasJSON" ? 'objects'
         AND jsonb_typeof(slide_rec."canvasJSON"->'objects') = 'array' THEN
        FOR obj IN
          SELECT value FROM jsonb_array_elements(slide_rec."canvasJSON"->'objects') AS t(value)
        LOOP
          IF jsonb_typeof(obj) <> 'object' THEN
            CONTINUE;
          END IF;
          obj := obj
            || jsonb_build_object(
              'left', COALESCE((obj->>'left')::double precision, 0) + offset_x,
              'infinityFrameId', 'legacy_frame_' || (i + 1)::text
            );
          objects := objects || jsonb_build_array(obj);
        END LOOP;
      END IF;
      i := i + 1;
    END LOOP;

    UPDATE "Project"
    SET "canvasJSON" = jsonb_build_object(
      'format', 'infinity',
      'version', 1,
      'objects', objects,
      'viewport', jsonb_build_object('zoom', 0.25, 'panX', 0, 'panY', 0),
      'generationHistory', '[]'::jsonb
    )
    WHERE id = r.id;
  END LOOP;
END $$;

-- Wrap remaining non-infinity canvases
UPDATE "Project"
SET "canvasJSON" = jsonb_build_object(
  'format', 'infinity',
  'version', 1,
  'objects', COALESCE("canvasJSON"->'objects', '[]'::jsonb),
  'viewport', jsonb_build_object('zoom', 0.25, 'panX', 0, 'panY', 0),
  'generationHistory', '[]'::jsonb
)
WHERE COALESCE("canvasJSON"->>'format', '') IS DISTINCT FROM 'infinity';

-- Seed Template catalog from approved public projects
INSERT INTO "Template" (
  "id", "title", "canvasJSON", "thumbnail",
  "category", "description", "status", "publishedAt", "createdAt", "updatedAt",
  "sourceProjectId", "authorId"
)
SELECT
  gen_random_uuid()::text,
  p."title",
  p."canvasJSON",
  p."thumbnail",
  p."communityCategory",
  p."communityDescription",
  p."communityStatus",
  p."publishedAt",
  COALESCE(p."publishedAt", p."createdAt"),
  CURRENT_TIMESTAMP,
  p."id",
  p."userId"
FROM "Project" p
WHERE p."isPublic" = true
  AND p."trashedAt" IS NULL
  AND p."communityStatus" = 'APPROVED'
ON CONFLICT ("sourceProjectId") DO NOTHING;

-- ── ProjectRevision: slides[] → canvasJSON ────────────────────────────────
ALTER TABLE "ProjectRevision" ADD COLUMN IF NOT EXISTS "canvasJSON" JSONB;

UPDATE "ProjectRevision"
SET "canvasJSON" = COALESCE(
  CASE
    WHEN jsonb_typeof("slides") = 'array'
      AND jsonb_array_length("slides") > 0
      AND ("slides"->0) ? 'canvasJSON'
      THEN "slides"->0->'canvasJSON'
    WHEN jsonb_typeof("slides") = 'object' THEN "slides"
    ELSE NULL
  END,
  jsonb_build_object(
    'format', 'infinity',
    'version', 1,
    'objects', '[]'::jsonb,
    'viewport', jsonb_build_object('zoom', 0.25, 'panX', 0, 'panY', 0),
    'generationHistory', '[]'::jsonb
  )
)
WHERE "canvasJSON" IS NULL;

ALTER TABLE "ProjectRevision" ALTER COLUMN "canvasJSON" SET NOT NULL;
ALTER TABLE "ProjectRevision" DROP COLUMN IF EXISTS "slides";

-- ── GenerationEvent ────────────────────────────────────────────────────────
ALTER TABLE "GenerationEvent" ADD COLUMN IF NOT EXISTS "frameCount" INTEGER;
UPDATE "GenerationEvent" SET "frameCount" = "slidesCount" WHERE "frameCount" IS NULL AND "slidesCount" IS NOT NULL;
ALTER TABLE "GenerationEvent" DROP COLUMN IF EXISTS "slidesCount";
ALTER TABLE "GenerationEvent" DROP COLUMN IF EXISTS "aspectRatio";

-- ── Drop Project size/ratio + folders + slides ─────────────────────────────
ALTER TABLE "Project" DROP CONSTRAINT IF EXISTS "Project_folderId_fkey";
DROP INDEX IF EXISTS "Project_folderId_idx";
ALTER TABLE "Project" DROP COLUMN IF EXISTS "folderId";
ALTER TABLE "Project" DROP COLUMN IF EXISTS "aspectRatio";
ALTER TABLE "Project" DROP COLUMN IF EXISTS "width";
ALTER TABLE "Project" DROP COLUMN IF EXISTS "height";

DROP TABLE IF EXISTS "Folder";
DROP TABLE IF EXISTS "Slide";
