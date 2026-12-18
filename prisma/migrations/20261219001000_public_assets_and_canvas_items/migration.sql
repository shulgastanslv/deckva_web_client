-- AlterTable
ALTER TABLE "MediaAsset" ADD COLUMN "isPublic" BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX "MediaAsset_isPublic_updatedAt_idx" ON "MediaAsset"("isPublic", "updatedAt");

-- CreateTable
CREATE TABLE "PublicCanvasItem" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "kind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "previewDataUrl" TEXT NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "objectId" TEXT NOT NULL,
    "canvasId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "PublicCanvasItem_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PublicCanvasItem_userId_canvasId_objectId_key" ON "PublicCanvasItem"("userId", "canvasId", "objectId");
CREATE INDEX "PublicCanvasItem_createdAt_idx" ON "PublicCanvasItem"("createdAt");
CREATE INDEX "PublicCanvasItem_canvasId_idx" ON "PublicCanvasItem"("canvasId");

ALTER TABLE "PublicCanvasItem" ADD CONSTRAINT "PublicCanvasItem_canvasId_fkey" FOREIGN KEY ("canvasId") REFERENCES "Canvas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PublicCanvasItem" ADD CONSTRAINT "PublicCanvasItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
