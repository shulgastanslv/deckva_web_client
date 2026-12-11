CREATE TABLE IF NOT EXISTS "bookmarked" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,

    CONSTRAINT "bookmarked_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "bookmarked_userId_projectId_key" ON "bookmarked"("userId", "projectId");
CREATE INDEX IF NOT EXISTS "bookmarked_userId_idx" ON "bookmarked"("userId");
CREATE INDEX IF NOT EXISTS "bookmarked_projectId_idx" ON "bookmarked"("projectId");

DO $$ BEGIN
  ALTER TABLE "bookmarked" ADD CONSTRAINT "bookmarked_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "bookmarked" ADD CONSTRAINT "bookmarked_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
