-- Deckva MCP access tokens and outbound MCP client connections.
CREATE TABLE IF NOT EXISTS "McpAccessToken" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastUsedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "name" TEXT NOT NULL,
    "prefix" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "McpAccessToken_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "McpAccessToken_tokenHash_key" ON "McpAccessToken"("tokenHash");
CREATE INDEX IF NOT EXISTS "McpAccessToken_userId_createdAt_idx" ON "McpAccessToken"("userId", "createdAt");

ALTER TABLE "McpAccessToken" DROP CONSTRAINT IF EXISTS "McpAccessToken_userId_fkey";
ALTER TABLE "McpAccessToken" ADD CONSTRAINT "McpAccessToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE IF NOT EXISTS "McpRemoteServer" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "authEnc" TEXT,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "lastCheckedAt" TIMESTAMP(3),
    "lastError" TEXT,
    "catalog" JSONB,
    "userId" TEXT NOT NULL,

    CONSTRAINT "McpRemoteServer_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "McpRemoteServer_userId_updatedAt_idx" ON "McpRemoteServer"("userId", "updatedAt");

ALTER TABLE "McpRemoteServer" DROP CONSTRAINT IF EXISTS "McpRemoteServer_userId_fkey";
ALTER TABLE "McpRemoteServer" ADD CONSTRAINT "McpRemoteServer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
