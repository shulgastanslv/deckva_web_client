-- CreateEnum
CREATE TYPE "PersonalStyleKind" AS ENUM ('CAROUSEL', 'IMAGE', 'VIDEO');

-- CreateTable
CREATE TABLE "PersonalStyle" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "prompt" TEXT NOT NULL,
    "kind" "PersonalStyleKind" NOT NULL DEFAULT 'CAROUSEL',
    "styleName" TEXT,
    "command" TEXT,
    "favorite" BOOLEAN NOT NULL DEFAULT false,
    "userId" TEXT NOT NULL,

    CONSTRAINT "PersonalStyle_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PersonalStyle_userId_updatedAt_idx" ON "PersonalStyle"("userId", "updatedAt");

-- CreateIndex
CREATE INDEX "PersonalStyle_userId_favorite_idx" ON "PersonalStyle"("userId", "favorite");

-- CreateIndex
CREATE INDEX "PersonalStyle_userId_kind_idx" ON "PersonalStyle"("userId", "kind");

-- AddForeignKey
ALTER TABLE "PersonalStyle" ADD CONSTRAINT "PersonalStyle_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
