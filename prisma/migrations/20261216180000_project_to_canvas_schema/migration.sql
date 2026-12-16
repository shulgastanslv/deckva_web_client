-- Align DB with lean schema: User + Canvas + CanvasRevision only.

-- ── Drop systems outside the new schema ───────────────────────────────────
DROP TABLE IF EXISTS "liked" CASCADE;
DROP TABLE IF EXISTS "bookmarked" CASCADE;
DROP TABLE IF EXISTS "SavedProject" CASCADE;
DROP TABLE IF EXISTS "CommunityReport" CASCADE;
DROP TABLE IF EXISTS "EditorChat" CASCADE;
DROP TABLE IF EXISTS "Notification" CASCADE;
DROP TABLE IF EXISTS "News" CASCADE;
DROP TABLE IF EXISTS "Template" CASCADE;
DROP TABLE IF EXISTS "ConnectorEvent" CASCADE;
DROP TABLE IF EXISTS "ConnectorAccount" CASCADE;
DROP TABLE IF EXISTS "GenerationEvent" CASCADE;
DROP TABLE IF EXISTS "GenerationDay" CASCADE;
DROP TABLE IF EXISTS "MediaAsset" CASCADE;
DROP TABLE IF EXISTS "Feedback" CASCADE;
DROP TABLE IF EXISTS "OrganizationInvite" CASCADE;
DROP TABLE IF EXISTS "OrganizationMember" CASCADE;
DROP TABLE IF EXISTS "Organization" CASCADE;
DROP TABLE IF EXISTS "CreditLedgerEntry" CASCADE;
DROP TABLE IF EXISTS "PaymentMethod" CASCADE;
DROP TABLE IF EXISTS "BillingPayment" CASCADE;
DROP TABLE IF EXISTS "CommunityBanner" CASCADE;
DROP TABLE IF EXISTS "Slide" CASCADE;
DROP TABLE IF EXISTS "Folder" CASCADE;
DROP TABLE IF EXISTS "AuthToken" CASCADE;

-- ── ProjectRevision → CanvasRevision ───────────────────────────────────────
ALTER TABLE IF EXISTS "ProjectRevision" ADD COLUMN IF NOT EXISTS "canvasJSON" JSONB;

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

ALTER TABLE IF EXISTS "ProjectRevision" ALTER COLUMN "canvasJSON" SET NOT NULL;
ALTER TABLE IF EXISTS "ProjectRevision" DROP COLUMN IF EXISTS "slides";

DO $$ BEGIN
  ALTER TABLE "ProjectRevision" RENAME COLUMN "projectId" TO "canvasId";
EXCEPTION
  WHEN undefined_table THEN NULL;
  WHEN undefined_column THEN NULL;
END $$;

ALTER INDEX IF EXISTS "ProjectRevision_projectId_createdAt_idx"
  RENAME TO "CanvasRevision_canvasId_createdAt_idx";

ALTER TABLE IF EXISTS "ProjectRevision" RENAME TO "CanvasRevision";
ALTER TABLE IF EXISTS "CanvasRevision" RENAME CONSTRAINT "ProjectRevision_pkey" TO "CanvasRevision_pkey";

DO $$ BEGIN
  ALTER TABLE "CanvasRevision" DROP CONSTRAINT IF EXISTS "ProjectRevision_projectId_fkey";
EXCEPTION WHEN undefined_table THEN NULL;
END $$;

-- ── Project → Canvas ───────────────────────────────────────────────────────
-- Ensure infinity-shaped canvasJSON
UPDATE "Project"
SET "canvasJSON" = jsonb_build_object(
  'format', 'infinity',
  'version', 1,
  'objects', COALESCE("canvasJSON"->'objects', '[]'::jsonb),
  'viewport', COALESCE(
    "canvasJSON"->'viewport',
    jsonb_build_object('zoom', 0.25, 'panX', 0, 'panY', 0)
  ),
  'generationHistory', COALESCE("canvasJSON"->'generationHistory', '[]'::jsonb)
)
WHERE COALESCE("canvasJSON"->>'format', '') IS DISTINCT FROM 'infinity';

ALTER TABLE IF EXISTS "Project" DROP CONSTRAINT IF EXISTS "Project_folderId_fkey";
ALTER TABLE IF EXISTS "Project" DROP CONSTRAINT IF EXISTS "Project_organizationId_fkey";
ALTER TABLE IF EXISTS "Project" DROP CONSTRAINT IF EXISTS "Project_communityUpdatedById_fkey";
ALTER TABLE IF EXISTS "Project" DROP CONSTRAINT IF EXISTS "Project_userId_fkey";

DROP INDEX IF EXISTS "Project_folderId_idx";
DROP INDEX IF EXISTS "Project_organizationId_idx";
DROP INDEX IF EXISTS "Project_userId_idx";
DROP INDEX IF EXISTS "Project_userId_createdAt_idx";
DROP INDEX IF EXISTS "Project_createdAt_idx";
DROP INDEX IF EXISTS "Project_trashedAt_idx";
DROP INDEX IF EXISTS "Project_isPublic_communityStatus_publishedAt_idx";

ALTER TABLE IF EXISTS "Project" DROP COLUMN IF EXISTS "aspectRatio";
ALTER TABLE IF EXISTS "Project" DROP COLUMN IF EXISTS "width";
ALTER TABLE IF EXISTS "Project" DROP COLUMN IF EXISTS "height";
ALTER TABLE IF EXISTS "Project" DROP COLUMN IF EXISTS "thumbnail";
ALTER TABLE IF EXISTS "Project" DROP COLUMN IF EXISTS "folderId";
ALTER TABLE IF EXISTS "Project" DROP COLUMN IF EXISTS "organizationId";
ALTER TABLE IF EXISTS "Project" DROP COLUMN IF EXISTS "communityStatus";
ALTER TABLE IF EXISTS "Project" DROP COLUMN IF EXISTS "publishedAt";
ALTER TABLE IF EXISTS "Project" DROP COLUMN IF EXISTS "communityCategory";
ALTER TABLE IF EXISTS "Project" DROP COLUMN IF EXISTS "communityUpdatedAt";
ALTER TABLE IF EXISTS "Project" DROP COLUMN IF EXISTS "communityUpdatedById";
ALTER TABLE IF EXISTS "Project" DROP COLUMN IF EXISTS "trashedAt";
ALTER TABLE IF EXISTS "Project" DROP COLUMN IF EXISTS "communityDescription";
ALTER TABLE IF EXISTS "Project" DROP COLUMN IF EXISTS "updatedAt";

ALTER TABLE IF EXISTS "Project" ADD COLUMN IF NOT EXISTS "isPublic" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE IF EXISTS "Project" RENAME TO "Canvas";
ALTER TABLE IF EXISTS "Canvas" RENAME CONSTRAINT "Project_pkey" TO "Canvas_pkey";

DO $$ BEGIN
  ALTER TABLE "Canvas" ADD CONSTRAINT "Canvas_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "CanvasRevision" ADD CONSTRAINT "CanvasRevision_canvasId_fkey"
    FOREIGN KEY ("canvasId") REFERENCES "Canvas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS "Canvas_userId_createdAt_idx" ON "Canvas"("userId", "createdAt");
CREATE INDEX IF NOT EXISTS "Canvas_createdAt_idx" ON "Canvas"("createdAt");
CREATE INDEX IF NOT EXISTS "CanvasRevision_canvasId_createdAt_idx" ON "CanvasRevision"("canvasId", "createdAt");

-- ── Slim User ──────────────────────────────────────────────────────────────
ALTER TABLE IF EXISTS "User" DROP CONSTRAINT IF EXISTS "User_activeOrganizationId_fkey";
ALTER TABLE IF EXISTS "User" DROP COLUMN IF EXISTS "activeOrganizationId";
ALTER TABLE IF EXISTS "User" DROP COLUMN IF EXISTS "generationDayKey";
ALTER TABLE IF EXISTS "User" DROP COLUMN IF EXISTS "generationsUsedToday";
ALTER TABLE IF EXISTS "User" DROP COLUMN IF EXISTS "unlimitedGenerations";
ALTER TABLE IF EXISTS "User" DROP COLUMN IF EXISTS "bannedAt";
ALTER TABLE IF EXISTS "User" DROP COLUMN IF EXISTS "onboardingCompletedAt";
ALTER TABLE IF EXISTS "User" DROP COLUMN IF EXISTS "onboardingUseCase";
ALTER TABLE IF EXISTS "User" DROP COLUMN IF EXISTS "onboardingOrgSize";
ALTER TABLE IF EXISTS "User" DROP COLUMN IF EXISTS "onboardingAttribution";
ALTER TABLE IF EXISTS "User" DROP COLUMN IF EXISTS "marketingEmailOptIn";
ALTER TABLE IF EXISTS "User" DROP COLUMN IF EXISTS "password";
ALTER TABLE IF EXISTS "User" DROP COLUMN IF EXISTS "emailVerified";

-- ── Drop unused enums ──────────────────────────────────────────────────────
DROP TYPE IF EXISTS "CommunityReportStatus";
DROP TYPE IF EXISTS "CommunityStatus";
DROP TYPE IF EXISTS "ConnectorEventKind";
DROP TYPE IF EXISTS "ConnectorProvider";
DROP TYPE IF EXISTS "ConnectorStatus";
DROP TYPE IF EXISTS "FeedbackSentiment";
DROP TYPE IF EXISTS "GenerationEventStatus";
DROP TYPE IF EXISTS "OrgMemberRole";
DROP TYPE IF EXISTS "OrganizationInviteStatus";
