-- Media asset folders

CREATE TABLE IF NOT EXISTS "MediaFolder" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "MediaFolder_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "MediaFolder_userId_updatedAt_idx" ON "MediaFolder"("userId", "updatedAt");
CREATE INDEX IF NOT EXISTS "MediaFolder_userId_name_idx" ON "MediaFolder"("userId", "name");

DO $$ BEGIN
  ALTER TABLE "MediaFolder" ADD CONSTRAINT "MediaFolder_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "MediaAsset" ADD COLUMN IF NOT EXISTS "folderId" TEXT;

CREATE INDEX IF NOT EXISTS "MediaAsset_userId_folderId_idx" ON "MediaAsset"("userId", "folderId");

DO $$ BEGIN
  ALTER TABLE "MediaAsset" ADD CONSTRAINT "MediaAsset_folderId_fkey"
    FOREIGN KEY ("folderId") REFERENCES "MediaFolder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
