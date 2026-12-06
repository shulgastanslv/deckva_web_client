-- CreateTable
CREATE TABLE "EditorChat" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL DEFAULT '',
    "pinned" BOOLEAN NOT NULL DEFAULT false,
    "turns" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "projectId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "EditorChat_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EditorChat_projectId_userId_updatedAt_idx" ON "EditorChat"("projectId", "userId", "updatedAt");

-- CreateIndex
CREATE INDEX "EditorChat_userId_idx" ON "EditorChat"("userId");

-- AddForeignKey
ALTER TABLE "EditorChat" ADD CONSTRAINT "EditorChat_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EditorChat" ADD CONSTRAINT "EditorChat_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
