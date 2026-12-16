-- Pin canvases in the studio recents list.
ALTER TABLE "Canvas" ADD COLUMN IF NOT EXISTS "pinned" BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS "Canvas_userId_pinned_title_idx" ON "Canvas"("userId", "pinned", "title");
