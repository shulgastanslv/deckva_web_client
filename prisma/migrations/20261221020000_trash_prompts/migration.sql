-- Soft-delete brand kits and personal styles, plus canvas object trash.
ALTER TABLE "BrandKit" ADD COLUMN IF NOT EXISTS "trashedAt" TIMESTAMP(3);
ALTER TABLE "PersonalStyle" ADD COLUMN IF NOT EXISTS "trashedAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "BrandKit_userId_trashedAt_idx" ON "BrandKit"("userId", "trashedAt");
CREATE INDEX IF NOT EXISTS "PersonalStyle_userId_trashedAt_idx" ON "PersonalStyle"("userId", "trashedAt");

ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "acquisitionSource" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "acquisitionNote" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "acquisitionAnsweredAt" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "productRating" INTEGER;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "productRatingMessage" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "productRatedAt" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "ratingDismissedAt" TIMESTAMP(3);

CREATE TABLE IF NOT EXISTS "CanvasTrashObject" (
    "id" TEXT NOT NULL,
    "objectKey" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "trashedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,
    "canvasId" TEXT NOT NULL,

    CONSTRAINT "CanvasTrashObject_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "CanvasTrashObject_canvasId_objectKey_key" ON "CanvasTrashObject"("canvasId", "objectKey");
CREATE INDEX IF NOT EXISTS "CanvasTrashObject_userId_trashedAt_idx" ON "CanvasTrashObject"("userId", "trashedAt");
CREATE INDEX IF NOT EXISTS "CanvasTrashObject_canvasId_trashedAt_idx" ON "CanvasTrashObject"("canvasId", "trashedAt");

DO $$ BEGIN
  ALTER TABLE "CanvasTrashObject" ADD CONSTRAINT "CanvasTrashObject_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TABLE "CanvasTrashObject" ADD CONSTRAINT "CanvasTrashObject_canvasId_fkey" FOREIGN KEY ("canvasId") REFERENCES "Canvas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
