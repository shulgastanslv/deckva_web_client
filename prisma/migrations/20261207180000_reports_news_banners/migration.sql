-- Drop template key-moment bullets.
ALTER TABLE "Project" DROP COLUMN IF EXISTS "communityKeyMoments";

-- Feedback sentiment.
CREATE TYPE "FeedbackSentiment" AS ENUM ('LIKE', 'DISLIKE');
ALTER TABLE "Feedback" ADD COLUMN "sentiment" "FeedbackSentiment";

-- Community reports.
CREATE TYPE "CommunityReportStatus" AS ENUM ('OPEN', 'REVIEWED', 'DISMISSED');

CREATE TABLE "CommunityReport" (
    "id" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "details" TEXT NOT NULL DEFAULT '',
    "status" "CommunityReportStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "projectId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "CommunityReport_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "CommunityReport_status_createdAt_idx" ON "CommunityReport"("status", "createdAt");
CREATE INDEX "CommunityReport_projectId_idx" ON "CommunityReport"("projectId");
CREATE INDEX "CommunityReport_userId_createdAt_idx" ON "CommunityReport"("userId", "createdAt");

ALTER TABLE "CommunityReport" ADD CONSTRAINT "CommunityReport_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CommunityReport" ADD CONSTRAINT "CommunityReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Community banners.
CREATE TABLE "CommunityBanner" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL DEFAULT '',
    "image" TEXT,
    "href" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommunityBanner_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "CommunityBanner_active_sortOrder_idx" ON "CommunityBanner"("active", "sortOrder");

-- News as a short blog post.
ALTER TABLE "News" ADD COLUMN "excerpt" TEXT NOT NULL DEFAULT '';
ALTER TABLE "News" ADD COLUMN "cover" TEXT;
