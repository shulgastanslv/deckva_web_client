-- Restore connectors (Google Drive + Pinterest)

DO $$ BEGIN
  CREATE TYPE "ConnectorProvider" AS ENUM ('GOOGLE_DRIVE', 'PINTEREST');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "ConnectorStatus" AS ENUM ('DISCONNECTED', 'CONNECTED', 'ERROR', 'EXPIRED');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "ConnectorEventKind" AS ENUM (
    'CONNECT', 'DISCONNECT', 'REFRESH', 'SYNC', 'IMPORT', 'PUBLISH', 'ERROR', 'INSIGHTS'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- If an older THREADS enum value exists, rebuild provider enum safely
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_enum e
    JOIN pg_type t ON t.oid = e.enumtypid
    WHERE t.typname = 'ConnectorProvider' AND e.enumlabel = 'THREADS'
  ) AND NOT EXISTS (
    SELECT 1 FROM pg_enum e
    JOIN pg_type t ON t.oid = e.enumtypid
    WHERE t.typname = 'ConnectorProvider' AND e.enumlabel = 'PINTEREST'
  ) THEN
    ALTER TYPE "ConnectorProvider" ADD VALUE 'PINTEREST';
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "ConnectorAccount" (
    "id" TEXT NOT NULL,
    "provider" "ConnectorProvider" NOT NULL,
    "status" "ConnectorStatus" NOT NULL DEFAULT 'DISCONNECTED',
    "externalAccountId" TEXT,
    "displayName" TEXT,
    "avatarUrl" TEXT,
    "scopes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "accessTokenEnc" TEXT,
    "refreshTokenEnc" TEXT,
    "tokenExpiresAt" TIMESTAMP(3),
    "metadata" JSONB,
    "lastSyncedAt" TIMESTAMP(3),
    "connectedAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "ConnectorAccount_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "ConnectorEvent" (
    "id" TEXT NOT NULL,
    "provider" "ConnectorProvider" NOT NULL,
    "kind" "ConnectorEventKind" NOT NULL,
    "label" TEXT,
    "meta" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,
    "connectorId" TEXT,

    CONSTRAINT "ConnectorEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "ConnectorAccount_userId_provider_key"
  ON "ConnectorAccount"("userId", "provider");
CREATE INDEX IF NOT EXISTS "ConnectorAccount_userId_idx" ON "ConnectorAccount"("userId");
CREATE INDEX IF NOT EXISTS "ConnectorAccount_provider_status_idx"
  ON "ConnectorAccount"("provider", "status");
CREATE INDEX IF NOT EXISTS "ConnectorEvent_userId_createdAt_idx"
  ON "ConnectorEvent"("userId", "createdAt");
CREATE INDEX IF NOT EXISTS "ConnectorEvent_userId_provider_createdAt_idx"
  ON "ConnectorEvent"("userId", "provider", "createdAt");
CREATE INDEX IF NOT EXISTS "ConnectorEvent_connectorId_createdAt_idx"
  ON "ConnectorEvent"("connectorId", "createdAt");

DO $$ BEGIN
  ALTER TABLE "ConnectorAccount" ADD CONSTRAINT "ConnectorAccount_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "ConnectorEvent" ADD CONSTRAINT "ConnectorEvent_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE "ConnectorEvent" ADD CONSTRAINT "ConnectorEvent_connectorId_fkey"
    FOREIGN KEY ("connectorId") REFERENCES "ConnectorAccount"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
