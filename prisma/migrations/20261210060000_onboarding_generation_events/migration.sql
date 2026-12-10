-- AlterTable
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "onboardingCompletedAt" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "onboardingUseCase" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "onboardingOrgSize" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "onboardingAttribution" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "marketingEmailOptIn" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "User_onboardingCompletedAt_idx" ON "User"("onboardingCompletedAt");

-- CreateEnum
DO $$ BEGIN
  CREATE TYPE "GenerationEventStatus" AS ENUM ('SUCCESS', 'REFUNDED', 'FAILED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- CreateTable
CREATE TABLE IF NOT EXISTS "GenerationEvent" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "GenerationEventStatus" NOT NULL DEFAULT 'SUCCESS',
    "dayKey" TEXT NOT NULL,
    "modelId" TEXT,
    "projectId" TEXT,
    "slidesCount" INTEGER,
    "aspectRatio" TEXT,
    "language" TEXT,
    "topic" VARCHAR(240),
    "durationMs" INTEGER,
    "error" VARCHAR(500),
    "userId" TEXT NOT NULL,

    CONSTRAINT "GenerationEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "GenerationEvent_userId_createdAt_idx" ON "GenerationEvent"("userId", "createdAt");
CREATE INDEX IF NOT EXISTS "GenerationEvent_createdAt_idx" ON "GenerationEvent"("createdAt");
CREATE INDEX IF NOT EXISTS "GenerationEvent_dayKey_idx" ON "GenerationEvent"("dayKey");
CREATE INDEX IF NOT EXISTS "GenerationEvent_modelId_idx" ON "GenerationEvent"("modelId");
CREATE INDEX IF NOT EXISTS "GenerationEvent_status_idx" ON "GenerationEvent"("status");

-- AddForeignKey
DO $$ BEGIN
  ALTER TABLE "GenerationEvent" ADD CONSTRAINT "GenerationEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
