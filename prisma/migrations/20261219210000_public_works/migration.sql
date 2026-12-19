-- CreateTable
CREATE TABLE "PublicWork" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "layout" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "details" TEXT,
    "coverDataUrl" TEXT NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "itemCount" INTEGER NOT NULL DEFAULT 1,
    "objectIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "items" JSONB NOT NULL,
    "canvasId" TEXT,
    "assetId" TEXT,
    "userId" TEXT NOT NULL,

    CONSTRAINT "PublicWork_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "PublicWork_createdAt_idx" ON "PublicWork"("createdAt");
CREATE INDEX "PublicWork_canvasId_idx" ON "PublicWork"("canvasId");
CREATE INDEX "PublicWork_assetId_idx" ON "PublicWork"("assetId");
CREATE INDEX "PublicWork_userId_canvasId_idx" ON "PublicWork"("userId", "canvasId");
CREATE INDEX "PublicWork_layout_createdAt_idx" ON "PublicWork"("layout", "createdAt");

ALTER TABLE "PublicWork" ADD CONSTRAINT "PublicWork_canvasId_fkey" FOREIGN KEY ("canvasId") REFERENCES "Canvas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PublicWork" ADD CONSTRAINT "PublicWork_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "MediaAsset"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PublicWork" ADD CONSTRAINT "PublicWork_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Existing published canvas objects become single-item works.
INSERT INTO "PublicWork" (
  "id", "createdAt", "updatedAt", "layout", "kind", "title", "description", "details",
  "coverDataUrl", "width", "height", "itemCount", "objectIds", "items",
  "canvasId", "assetId", "userId"
)
SELECT
  pci."id",
  pci."createdAt",
  pci."updatedAt",
  'single',
  CASE WHEN pci."kind" = 'frame' THEN 'frame' ELSE 'element' END,
  pci."title",
  NULL,
  NULL,
  pci."previewDataUrl",
  pci."width",
  pci."height",
  1,
  ARRAY[pci."objectId"]::TEXT[],
  jsonb_build_array(
    jsonb_build_object(
      'objectId', pci."objectId",
      'title', pci."title",
      'previewDataUrl', pci."previewDataUrl",
      'width', pci."width",
      'height', pci."height"
    )
  ),
  pci."canvasId",
  NULL,
  pci."userId"
FROM "PublicCanvasItem" pci;

-- Public assets become asset works.
INSERT INTO "PublicWork" (
  "id", "createdAt", "updatedAt", "layout", "kind", "title", "description", "details",
  "coverDataUrl", "width", "height", "itemCount", "objectIds", "items",
  "canvasId", "assetId", "userId"
)
SELECT
  'asset_' || ma."id",
  ma."createdAt",
  ma."updatedAt",
  'asset',
  'asset',
  ma."name",
  NULL,
  NULL,
  ma."dataUrl",
  ma."width",
  ma."height",
  1,
  ARRAY[]::TEXT[],
  jsonb_build_array(
    jsonb_build_object(
      'objectId', NULL,
      'title', ma."name",
      'previewDataUrl', ma."dataUrl",
      'width', ma."width",
      'height', ma."height"
    )
  ),
  NULL,
  ma."id",
  ma."userId"
FROM "MediaAsset" ma
WHERE ma."isPublic" = true;

-- Public canvases with a revision thumbnail become carousel works.
INSERT INTO "PublicWork" (
  "id", "createdAt", "updatedAt", "layout", "kind", "title", "description", "details",
  "coverDataUrl", "width", "height", "itemCount", "objectIds", "items",
  "canvasId", "assetId", "userId"
)
SELECT
  'canvas_' || c."id",
  c."createdAt",
  c."updatedAt",
  'carousel',
  'canvas',
  c."title",
  NULL,
  NULL,
  rev."thumbnail",
  NULL,
  NULL,
  1,
  ARRAY[]::TEXT[],
  jsonb_build_array(
    jsonb_build_object(
      'objectId', NULL,
      'title', c."title",
      'previewDataUrl', rev."thumbnail",
      'width', NULL,
      'height', NULL
    )
  ),
  c."id",
  NULL,
  c."userId"
FROM "Canvas" c
JOIN LATERAL (
  SELECT r."thumbnail"
  FROM "CanvasRevision" r
  WHERE r."canvasId" = c."id"
    AND r."thumbnail" IS NOT NULL
    AND r."thumbnail" LIKE 'data:image%'
  ORDER BY r."createdAt" DESC
  LIMIT 1
) rev ON true
WHERE c."isPublic" = true
  AND c."trashedAt" IS NULL;

-- Drop old per-object publication table.
DROP TABLE "PublicCanvasItem";
