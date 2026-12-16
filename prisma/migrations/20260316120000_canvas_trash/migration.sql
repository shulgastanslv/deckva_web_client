-- Soft-delete / Trash for canvases + updatedAt for library "Modified"
ALTER TABLE "Canvas" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "Canvas" ADD COLUMN IF NOT EXISTS "trashedAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "Canvas_userId_trashedAt_idx" ON "Canvas"("userId", "trashedAt");
