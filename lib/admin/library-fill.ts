import { z } from "zod";

import { writeAudit } from "@/lib/admin/audit";
import { AdminHttpError } from "@/lib/admin/errors";
import type { StaffActor } from "@/lib/admin/guard";
import { describeImagesUpstream } from "@/lib/ai/describe";
import { fileToDataUrl, parseImageDataUrl } from "@/lib/admin/image-meta";
import { clientIp, clientUa } from "@/lib/admin/request";
import { hasPermission } from "@/lib/admin/roles";
import { buildGenerationDocument } from "@/lib/infinity/build-generation-document";
import type { Prisma } from "@/lib/generated/prisma/client";
import { CacheTag, canvasCacheTag } from "@/lib/keys";
import { prisma } from "@/lib/prisma";
import { touchStudioCache } from "@/lib/server/revalidate";
import {
  clipPublishText,
  clipPublishTitle,
  publicWorkStyleId,
} from "@/lib/studio/public-work-style";

const MAX_IMAGES = 8;

const publishItemSchema = z.object({
  name: z.string().trim().min(1).max(240),
  dataUrl: z.string().min(32).max(12_000_000),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(2000).nullable().optional(),
  details: z.string().trim().max(2000).nullable().optional(),
});

const publishSchema = z.object({
  mode: z.enum(["images", "carousel", "assets"]),
  title: z.string().trim().max(160).optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  details: z.string().trim().max(2000).nullable().optional(),
  items: z.array(publishItemSchema).min(1).max(MAX_IMAGES),
});

function needLibrary(actor: StaffActor) {
  if (!hasPermission(actor.role, "gallery.moderate")) {
    throw new AdminHttpError(403, "FORBIDDEN", "Insufficient permission");
  }
}

async function readImages(request: Request) {
  const type = request.headers.get("content-type") ?? "";
  const rows: Array<{ name: string; dataUrl: string }> = [];

  if (type.includes("multipart/form-data")) {
    const form = await request.formData();
    const files = form.getAll("images").filter((value): value is File => value instanceof File);
    for (const file of files.slice(0, MAX_IMAGES)) {
      rows.push(await fileToDataUrl(file));
    }
  } else {
    const body = (await request.json()) as { images?: Array<{ name?: string; dataUrl?: string }> };
    for (const image of (body.images ?? []).slice(0, MAX_IMAGES)) {
      if (!image.dataUrl) continue;
      rows.push({ name: image.name?.trim() || "image", dataUrl: image.dataUrl });
    }
  }

  if (rows.length === 0) {
    throw new AdminHttpError(400, "BAD_REQUEST", "Add at least one image");
  }
  return rows;
}

export async function analyzeLibraryImages(request: Request, actor: StaffActor) {
  needLibrary(actor);
  const images = await readImages(request);
  const parsed = images.map((image) => ({
    name: image.name,
    ...parseImageDataUrl(image.dataUrl),
  }));
  let described;
  try {
    described = await describeImagesUpstream(
      parsed.map((image) => ({ name: image.name, dataUrl: image.dataUrl })),
    );
  } catch (error) {
    throw new AdminHttpError(
      502,
      "DESCRIBE_FAILED",
      error instanceof Error ? error.message : "Image describe failed",
    );
  }

  const items = parsed.map((image, index) => {
    const copy = described[index];
    return {
      name: image.name,
      dataUrl: image.dataUrl,
      mimeType: image.mimeType,
      width: image.width,
      height: image.height,
      title: copy?.title || image.name,
      description: copy?.description || "",
      details: copy?.details || "",
    };
  });
  return { items };
}

export async function publishLibraryImages(
  request: Request,
  actor: StaffActor,
) {
  needLibrary(actor);
  const parsed = publishSchema.safeParse(await request.json());
  if (!parsed.success) {
    throw new AdminHttpError(400, "BAD_REQUEST", "Invalid publish payload");
  }

  const prepared = parsed.data.items.map((item) => {
    const image = parseImageDataUrl(item.dataUrl);
    return {
      ...item,
      dataUrl: image.dataUrl,
      mimeType: image.mimeType,
      width: image.width,
      height: image.height,
      title: clipPublishTitle(item.title, "image"),
      description: clipPublishText(item.description),
      details: clipPublishText(item.details),
    };
  });

  if (parsed.data.mode === "assets") {
    const created = [];
    for (const item of prepared) {
      const row = await prisma.mediaAsset.create({
        data: {
          userId: actor.id,
          name: item.title,
          dataUrl: item.dataUrl,
          mimeType: item.mimeType,
          width: item.width,
          height: item.height,
          bytes: Buffer.from(item.dataUrl.split(",")[1] ?? "", "base64").length,
          tags: [],
          isPublic: false,
        },
        select: { id: true, name: true },
      });
      created.push(row);
    }
    touchStudioCache(CacheTag.assets);
    await writeAudit({
      actorId: actor.id,
      action: "library.assets",
      entityKind: "asset",
      entityId: created[0]?.id ?? null,
      after: { count: created.length },
      ip: clientIp(request),
      userAgent: clientUa(request),
    });
    return { mode: "assets", ids: created.map((row) => row.id) };
  }

  if (parsed.data.mode === "images") {
    const ids: string[] = [];
    for (const item of prepared) {
      const row = await prisma.publicWork.create({
        data: {
          userId: actor.id,
          layout: "single",
          kind: "element",
          title: item.title,
          description: item.description,
          details: item.details,
          style: publicWorkStyleId(null, item.details),
          coverDataUrl: item.dataUrl,
          width: item.width,
          height: item.height,
          itemCount: 1,
          objectIds: [],
          items: [
            {
              objectId: null,
              title: item.title,
              previewDataUrl: item.dataUrl,
              width: item.width,
              height: item.height,
            },
          ],
          moderationStatus: "APPROVED",
        },
        select: { id: true },
      });
      ids.push(row.id);
    }
    touchStudioCache(CacheTag.publicFeed);
    await writeAudit({
      actorId: actor.id,
      action: "library.images",
      entityKind: "publicWork",
      entityId: ids[0] ?? null,
      after: { count: ids.length },
      ip: clientIp(request),
      userAgent: clientUa(request),
    });
    return { mode: "images", ids };
  }

  const title = clipPublishTitle(
    parsed.data.title || prepared[0]?.title,
    "carousel",
  );
  const description = clipPublishText(
    parsed.data.description || prepared[0]?.description,
  );
  const details = clipPublishText(parsed.data.details || prepared[0]?.details);
  const document = buildGenerationDocument({
    images: prepared.map((item) => ({ src: item.dataUrl })),
  });
  const canvas = await prisma.canvas.create({
    data: {
      userId: actor.id,
      title,
      isPublic: true,
      canvasJSON: document as unknown as Prisma.InputJsonValue,
    },
    select: { id: true },
  });
  const frames = document.objects.filter(
    (object) => object.infinityKind === "frame",
  );
  const items = prepared.map((item, index) => ({
    objectId:
      typeof frames[index]?.infinityObjectId === "string"
        ? frames[index]!.infinityObjectId
        : null,
    title: item.title,
    previewDataUrl: item.dataUrl,
    width: item.width,
    height: item.height,
  }));
  const work = await prisma.publicWork.create({
    data: {
      userId: actor.id,
      canvasId: canvas.id,
      layout: "carousel",
      kind: "canvas",
      title,
      description,
      details,
      style: publicWorkStyleId(null, details),
      coverDataUrl: prepared[0]!.dataUrl,
      width: prepared[0]!.width,
      height: prepared[0]!.height,
      itemCount: items.length,
      objectIds: items
        .map((item) => item.objectId)
        .filter((id): id is string => Boolean(id)),
      items,
      moderationStatus: "APPROVED",
    },
    select: { id: true },
  });
  touchStudioCache(CacheTag.publicFeed, CacheTag.canvases, canvasCacheTag(canvas.id));
  await writeAudit({
    actorId: actor.id,
    action: "library.carousel",
    entityKind: "publicWork",
    entityId: work.id,
    after: { canvasId: canvas.id, count: items.length },
    ip: clientIp(request),
    userAgent: clientUa(request),
  });
  return { mode: "carousel", ids: [work.id], canvasId: canvas.id };
}
