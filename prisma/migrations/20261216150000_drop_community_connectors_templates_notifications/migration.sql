-- Drop community / connectors / templates / notifications systems

-- Dependent tables first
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

-- Project community columns
ALTER TABLE "Project" DROP COLUMN IF EXISTS "isPublic";
ALTER TABLE "Project" DROP COLUMN IF EXISTS "publishedAt";
ALTER TABLE "Project" DROP COLUMN IF EXISTS "communityUpdatedAt";
ALTER TABLE "Project" DROP COLUMN IF EXISTS "communityStatus";
ALTER TABLE "Project" DROP COLUMN IF EXISTS "communityCategory";
ALTER TABLE "Project" DROP COLUMN IF EXISTS "communityDescription";
ALTER TABLE "Project" DROP COLUMN IF EXISTS "communityUpdatedById";

-- Enums
DROP TYPE IF EXISTS "CommunityReportStatus";
DROP TYPE IF EXISTS "CommunityStatus";
DROP TYPE IF EXISTS "ConnectorEventKind";
DROP TYPE IF EXISTS "ConnectorStatus";
DROP TYPE IF EXISTS "ConnectorProvider";
