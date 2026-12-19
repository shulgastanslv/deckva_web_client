-- AlterTable
ALTER TABLE "PublicCanvasItem" ADD COLUMN "slides" JSONB;
ALTER TABLE "PublicCanvasItem" ADD COLUMN "slideCount" INTEGER NOT NULL DEFAULT 0;
