-- Staff roles
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'MODERATOR';
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'SUPPORT';
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'ANALYST';

DO $$ BEGIN
  CREATE TYPE "PublicModerationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'REMOVED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE "GenerationJobStatus" AS ENUM ('QUEUED', 'RUNNING', 'SUCCESS', 'FAILED', 'RETRYING', 'CANCELLED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE "ReportStatus" AS ENUM ('OPEN', 'RESOLVED', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE "ReportTargetKind" AS ENUM ('PUBLIC_WORK', 'CANVAS', 'USER', 'ASSET', 'FEEDBACK');
EXCEPTION WHEN duplicate_object THEN null; END $$;

ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "bannedAt" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "blockedReason" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "sessionEpoch" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "Canvas" ADD COLUMN IF NOT EXISTS "blockedAt" TIMESTAMP(3);
ALTER TABLE "Canvas" ADD COLUMN IF NOT EXISTS "blockedReason" TEXT;
CREATE INDEX IF NOT EXISTS "Canvas_blockedAt_idx" ON "Canvas"("blockedAt");

ALTER TABLE "MediaAsset" ADD COLUMN IF NOT EXISTS "trashedAt" TIMESTAMP(3);
CREATE INDEX IF NOT EXISTS "MediaAsset_trashedAt_idx" ON "MediaAsset"("trashedAt");

ALTER TABLE "MediaFolder" ADD COLUMN IF NOT EXISTS "trashedAt" TIMESTAMP(3);

ALTER TABLE "BrandKit" ADD COLUMN IF NOT EXISTS "published" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "BrandKit" ADD COLUMN IF NOT EXISTS "availability" TEXT NOT NULL DEFAULT 'private';
CREATE INDEX IF NOT EXISTS "BrandKit_published_updatedAt_idx" ON "BrandKit"("published", "updatedAt");

ALTER TABLE "PersonalStyle" ADD COLUMN IF NOT EXISTS "published" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "PersonalStyle" ADD COLUMN IF NOT EXISTS "availability" TEXT NOT NULL DEFAULT 'private';
CREATE INDEX IF NOT EXISTS "PersonalStyle_published_updatedAt_idx" ON "PersonalStyle"("published", "updatedAt");

ALTER TABLE "PublicWork" ADD COLUMN IF NOT EXISTS "moderationStatus" "PublicModerationStatus" NOT NULL DEFAULT 'APPROVED';
ALTER TABLE "PublicWork" ADD COLUMN IF NOT EXISTS "featured" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "PublicWork" ADD COLUMN IF NOT EXISTS "moderatedAt" TIMESTAMP(3);
ALTER TABLE "PublicWork" ADD COLUMN IF NOT EXISTS "moderatedById" TEXT;
ALTER TABLE "PublicWork" ADD COLUMN IF NOT EXISTS "rejectionReason" TEXT;
ALTER TABLE "PublicWork" ADD COLUMN IF NOT EXISTS "removedAt" TIMESTAMP(3);
CREATE INDEX IF NOT EXISTS "PublicWork_moderationStatus_createdAt_idx" ON "PublicWork"("moderationStatus", "createdAt");
CREATE INDEX IF NOT EXISTS "PublicWork_featured_createdAt_idx" ON "PublicWork"("featured", "createdAt");

CREATE TABLE IF NOT EXISTS "UserSession" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ip" TEXT,
    "userAgent" TEXT,
    "revokedAt" TIMESTAMP(3),
    "userId" TEXT NOT NULL,
    CONSTRAINT "UserSession_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "UserSession_userId_createdAt_idx" ON "UserSession"("userId", "createdAt");

CREATE TABLE IF NOT EXISTS "GenerationJob" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "startedAt" TIMESTAMP(3),
    "finishedAt" TIMESTAMP(3),
    "status" "GenerationJobStatus" NOT NULL DEFAULT 'QUEUED',
    "kind" TEXT NOT NULL,
    "modelId" TEXT,
    "topic" VARCHAR(240),
    "canvasId" TEXT,
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "durationMs" INTEGER,
    "tokensIn" INTEGER,
    "tokensOut" INTEGER,
    "costUsd" DOUBLE PRECISION,
    "error" VARCHAR(500),
    "meta" JSONB,
    "userId" TEXT NOT NULL,
    CONSTRAINT "GenerationJob_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "GenerationJob_userId_createdAt_idx" ON "GenerationJob"("userId", "createdAt");
CREATE INDEX IF NOT EXISTS "GenerationJob_status_createdAt_idx" ON "GenerationJob"("status", "createdAt");
CREATE INDEX IF NOT EXISTS "GenerationJob_modelId_createdAt_idx" ON "GenerationJob"("modelId", "createdAt");
CREATE INDEX IF NOT EXISTS "GenerationJob_createdAt_idx" ON "GenerationJob"("createdAt");

CREATE TABLE IF NOT EXISTS "Report" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "status" "ReportStatus" NOT NULL DEFAULT 'OPEN',
    "targetKind" "ReportTargetKind" NOT NULL,
    "targetId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "details" TEXT,
    "resolution" TEXT,
    "resolvedAt" TIMESTAMP(3),
    "reporterId" TEXT,
    "resolverId" TEXT,
    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "Report_status_createdAt_idx" ON "Report"("status", "createdAt");
CREATE INDEX IF NOT EXISTS "Report_targetKind_targetId_idx" ON "Report"("targetKind", "targetId");
CREATE INDEX IF NOT EXISTS "Report_reporterId_createdAt_idx" ON "Report"("reporterId", "createdAt");

CREATE TABLE IF NOT EXISTS "AdminAuditLog" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "action" TEXT NOT NULL,
    "entityKind" TEXT NOT NULL,
    "entityId" TEXT,
    "reason" TEXT,
    "before" JSONB,
    "after" JSONB,
    "ip" TEXT,
    "userAgent" TEXT,
    "meta" JSONB,
    "actorId" TEXT NOT NULL,
    CONSTRAINT "AdminAuditLog_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "AdminAuditLog_createdAt_idx" ON "AdminAuditLog"("createdAt");
CREATE INDEX IF NOT EXISTS "AdminAuditLog_actorId_createdAt_idx" ON "AdminAuditLog"("actorId", "createdAt");
CREATE INDEX IF NOT EXISTS "AdminAuditLog_action_createdAt_idx" ON "AdminAuditLog"("action", "createdAt");
CREATE INDEX IF NOT EXISTS "AdminAuditLog_entityKind_entityId_idx" ON "AdminAuditLog"("entityKind", "entityId");

CREATE TABLE IF NOT EXISTS "AdminSavedView" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "resource" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "query" JSONB NOT NULL,
    "userId" TEXT NOT NULL,
    CONSTRAINT "AdminSavedView_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "AdminSavedView_userId_resource_idx" ON "AdminSavedView"("userId", "resource");

CREATE TABLE IF NOT EXISTS "AppSetting" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AppSetting_pkey" PRIMARY KEY ("key")
);

CREATE TABLE IF NOT EXISTS "FeatureFlag" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "description" TEXT,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "roles" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "userIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "FeatureFlag_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "FeatureFlag_key_key" ON "FeatureFlag"("key");

CREATE TABLE IF NOT EXISTS "StyleChipConfig" (
    "key" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "StyleChipConfig_pkey" PRIMARY KEY ("key")
);

CREATE TABLE IF NOT EXISTS "StyleChipTheme" (
    "id" TEXT NOT NULL,
    "chipKey" TEXT NOT NULL,
    "themeKey" TEXT NOT NULL,
    "title" JSONB NOT NULL,
    "prompt" JSONB NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "StyleChipTheme_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "StyleChipTheme_chipKey_themeKey_key" ON "StyleChipTheme"("chipKey", "themeKey");
CREATE INDEX IF NOT EXISTS "StyleChipTheme_chipKey_sortOrder_idx" ON "StyleChipTheme"("chipKey", "sortOrder");

CREATE TABLE IF NOT EXISTS "BrandKitRevision" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "snapshot" JSONB NOT NULL,
    "brandKitId" TEXT NOT NULL,
    "actorId" TEXT,
    CONSTRAINT "BrandKitRevision_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "BrandKitRevision_brandKitId_createdAt_idx" ON "BrandKitRevision"("brandKitId", "createdAt");

CREATE TABLE IF NOT EXISTS "PersonalStyleRevision" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "snapshot" JSONB NOT NULL,
    "styleId" TEXT NOT NULL,
    "actorId" TEXT,
    CONSTRAINT "PersonalStyleRevision_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "PersonalStyleRevision_styleId_createdAt_idx" ON "PersonalStyleRevision"("styleId", "createdAt");

CREATE TABLE IF NOT EXISTS "AdminIdempotency" (
    "key" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "response" JSONB NOT NULL,
    CONSTRAINT "AdminIdempotency_pkey" PRIMARY KEY ("key")
);

DO $$ BEGIN
  ALTER TABLE "UserSession" ADD CONSTRAINT "UserSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "GenerationJob" ADD CONSTRAINT "GenerationJob_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "Report" ADD CONSTRAINT "Report_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "Report" ADD CONSTRAINT "Report_resolverId_fkey" FOREIGN KEY ("resolverId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "AdminAuditLog" ADD CONSTRAINT "AdminAuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "AdminSavedView" ADD CONSTRAINT "AdminSavedView_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "StyleChipTheme" ADD CONSTRAINT "StyleChipTheme_chipKey_fkey" FOREIGN KEY ("chipKey") REFERENCES "StyleChipConfig"("key") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "BrandKitRevision" ADD CONSTRAINT "BrandKitRevision_brandKitId_fkey" FOREIGN KEY ("brandKitId") REFERENCES "BrandKit"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "BrandKitRevision" ADD CONSTRAINT "BrandKitRevision_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "PersonalStyleRevision" ADD CONSTRAINT "PersonalStyleRevision_styleId_fkey" FOREIGN KEY ("styleId") REFERENCES "PersonalStyle"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "PersonalStyleRevision" ADD CONSTRAINT "PersonalStyleRevision_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
