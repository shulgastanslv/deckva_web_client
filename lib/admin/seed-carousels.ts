import { AdminHttpError } from "@/lib/admin/errors";
import { rasterSeedPreview } from "@/lib/admin/safe-image";
import type { Prisma } from "@/lib/generated/prisma/client";
import { draftCanvasTitle } from "@/lib/infinity/build-generation-document";
import { CacheTag, canvasCacheTag } from "@/lib/keys";
import { prisma } from "@/lib/prisma";
import { touchStudioCache } from "@/lib/server/revalidate";
import { displayStyleLabel } from "@/lib/studio/ai-style-label";
import { buildDocumentFromGeneration } from "@/lib/studio/build-generated-carousel";
import { listCanvasFramePreviews } from "@/lib/studio/public-work-frames";
import {
  clipPublishText,
  clipPublishTitle,
  composePublishDetails,
  PUBLISH_DETAILS_MAX,
} from "@/lib/studio/public-work-style";
import { STYLE_CHIP_THEME_CATALOG } from "@/lib/studio/style-chip-theme-catalog";
import {
  AI_STYLE_IDS,
  STYLE_KEYS,
  toCatalogAiStyleId,
  type AiStyleId,
  type StyleKey,
} from "@/lib/studio/style-keys";

export const ADMIN_SEED_KIND = "carousel-seed";
export const SEED_TOPIC_MAX = 24;
export const SEED_SLIDES_MAX = 12;
export const SEED_PUBLISH_MAX = 36;

export type SeedLanguage = "ru" | "en" | "be";

export type AdminSeedMeta = {
  kind: typeof ADMIN_SEED_KIND;
  batchId: string;
  actorId: string;
  style: AiStyleId;
  topic: string;
  language: SeedLanguage;
  title: string;
  description: string | null;
  details: string | null;
  publicWorkId: string | null;
  groupId: string | null;
  previewUrls: string[];
};

export type SeedItem = {
  id: string;
  batchId: string;
  style: string;
  styleLabel: string;
  topic: string;
  language: string;
  title: string;
  description: string | null;
  details: string | null;
  previewUrls: string[];
  publicWorkId: string | null;
  createdAt: string;
};

const generatingActors = new Set<string>();

export function parseSeedTopics(raw: string): string[] {
  const topics = raw
    .split(/\r?\n|[;]+/)
    .map((line) => line.trim().replace(/\s+/g, " "))
    .filter((line) => line.length >= 2)
    .map((line) => line.slice(0, 2000));
  const unique: string[] = [];
  for (const topic of topics) {
    if (!unique.includes(topic)) unique.push(topic);
    if (unique.length >= SEED_TOPIC_MAX) break;
  }
  return unique;
}

export function catalogTopicForStyle(
  key: StyleKey,
  language: SeedLanguage,
): string {
  const theme = STYLE_CHIP_THEME_CATALOG[key]?.[0];
  const prompt = theme?.prompt[language] || theme?.prompt.en || theme?.prompt.ru;
  return (prompt ?? key).trim().slice(0, 2000);
}

export function planSeedItems(
  topics: string[],
  language: SeedLanguage,
): Array<{ style: AiStyleId; styleKey: StyleKey; topic: string }> {
  return STYLE_KEYS.map((styleKey, index) => ({
    style: `s_${styleKey}` as AiStyleId,
    styleKey,
    topic:
      topics.length > 0
        ? topics[index % topics.length]!
        : catalogTopicForStyle(styleKey, language),
  }));
}

export function readAdminSeed(canvasJSON: unknown): AdminSeedMeta | null {
  if (!canvasJSON || typeof canvasJSON !== "object" || Array.isArray(canvasJSON)) {
    return null;
  }
  const raw = (canvasJSON as { adminSeed?: unknown }).adminSeed;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const row = raw as Record<string, unknown>;
  if (row.kind !== ADMIN_SEED_KIND) return null;
  const style = toCatalogAiStyleId(
    typeof row.style === "string" ? row.style : null,
  );
  const batchId = typeof row.batchId === "string" ? row.batchId.trim() : "";
  const topic = typeof row.topic === "string" ? row.topic.trim() : "";
  if (!style || !batchId || topic.length < 2) return null;
  const language =
    row.language === "en" || row.language === "be" || row.language === "ru"
      ? row.language
      : "ru";
  return {
    kind: ADMIN_SEED_KIND,
    batchId,
    actorId: typeof row.actorId === "string" ? row.actorId : "",
    style,
    topic,
    language,
    title: typeof row.title === "string" ? row.title : topic,
    description: typeof row.description === "string" ? row.description : null,
    details: typeof row.details === "string" ? row.details : null,
    publicWorkId:
      typeof row.publicWorkId === "string" ? row.publicWorkId : null,
    groupId: typeof row.groupId === "string" ? row.groupId : null,
    previewUrls: Array.isArray(row.previewUrls)
      ? row.previewUrls.filter((url): url is string => typeof url === "string")
      : [],
  };
}

function withSeedMeta(
  canvasJSON: unknown,
  meta: AdminSeedMeta,
): Prisma.InputJsonValue {
  const base =
    canvasJSON && typeof canvasJSON === "object" && !Array.isArray(canvasJSON)
      ? (canvasJSON as Record<string, unknown>)
      : {};
  return { ...base, adminSeed: meta } as Prisma.InputJsonValue;
}

function toSeedItem(
  id: string,
  title: string,
  createdAt: Date,
  canvasJSON: unknown,
  meta: AdminSeedMeta,
): SeedItem {
  const frames = listCanvasFramePreviews(canvasJSON, meta.title || title);
  const previewUrls = frames
    .map((frame) => frame.preview)
    .filter(Boolean)
    .slice(0, 8);
  return {
    id,
    batchId: meta.batchId,
    style: meta.style,
    styleLabel: displayStyleLabel(meta.style),
    topic: meta.topic,
    language: meta.language,
    title: meta.title || title,
    description: meta.description,
    details: meta.details,
    previewUrls: previewUrls.length > 0 ? previewUrls : meta.previewUrls,
    publicWorkId: meta.publicWorkId,
    createdAt: createdAt.toISOString(),
  };
}

async function seedCanvasIds(batchId?: string | null): Promise<string[]> {
  if (batchId) {
    const rows = await prisma.$queryRaw<{ id: string }[]>`
      SELECT id
      FROM "Canvas"
      WHERE "trashedAt" IS NULL
        AND "canvasJSON"#>>'{adminSeed,kind}' = ${ADMIN_SEED_KIND}
        AND "canvasJSON"#>>'{adminSeed,batchId}' = ${batchId}
      ORDER BY "createdAt" DESC
      LIMIT 80
    `;
    return rows.map((row) => row.id);
  }
  const rows = await prisma.$queryRaw<{ id: string }[]>`
    SELECT id
    FROM "Canvas"
    WHERE "trashedAt" IS NULL
      AND "canvasJSON"#>>'{adminSeed,kind}' = ${ADMIN_SEED_KIND}
    ORDER BY "createdAt" DESC
    LIMIT 80
  `;
  return rows.map((row) => row.id);
}

async function findSeedByBatchStyle(
  batchId: string,
  style: string,
): Promise<{ id: string } | null> {
  const rows = await prisma.$queryRaw<{ id: string }[]>`
    SELECT id
    FROM "Canvas"
    WHERE "trashedAt" IS NULL
      AND "canvasJSON"#>>'{adminSeed,kind}' = ${ADMIN_SEED_KIND}
      AND "canvasJSON"#>>'{adminSeed,batchId}' = ${batchId}
      AND "canvasJSON"#>>'{adminSeed,style}' = ${style}
    LIMIT 1
  `;
  return rows[0] ?? null;
}

export async function listSeedCarousels(batchId?: string | null): Promise<{
  styles: Array<{ id: AiStyleId; key: StyleKey; label: string }>;
  catalogTopics: Record<SeedLanguage, Array<{ style: AiStyleId; topic: string }>>;
  items: SeedItem[];
}> {
  const ids = await seedCanvasIds(batchId);
  const rows =
    ids.length === 0
      ? []
      : await prisma.canvas.findMany({
          where: { id: { in: ids }, trashedAt: null },
          select: {
            id: true,
            title: true,
            createdAt: true,
            canvasJSON: true,
          },
        });
  const byId = new Map(rows.map((row) => [row.id, row]));
  const items: SeedItem[] = [];
  for (const id of ids) {
    const row = byId.get(id);
    if (!row) continue;
    const meta = readAdminSeed(row.canvasJSON);
    if (!meta) continue;
    items.push(toSeedItem(row.id, row.title, row.createdAt, row.canvasJSON, meta));
  }
  return {
    styles: STYLE_KEYS.map((key) => ({
      id: `s_${key}` as AiStyleId,
      key,
      label: displayStyleLabel(`s_${key}`),
    })),
    catalogTopics: {
      ru: planSeedItems([], "ru").map((item) => ({
        style: item.style,
        topic: item.topic,
      })),
      en: planSeedItems([], "en").map((item) => ({
        style: item.style,
        topic: item.topic,
      })),
      be: planSeedItems([], "be").map((item) => ({
        style: item.style,
        topic: item.topic,
      })),
    },
    items,
  };
}

function autofillCopy(input: {
  topic: string;
  generatedTitle: string;
  style: AiStyleId;
  groupId: string;
  slides: Array<{ heading?: string; about?: string }>;
}): { title: string; description: string | null; details: string | null } {
  const first = input.slides[0];
  const description = clipPublishText(
    first?.about || first?.heading || input.topic,
  );
  const title = clipPublishTitle(
    input.generatedTitle || input.topic,
    input.topic,
  );
  const details = clipPublishText(
    composePublishDetails(input.topic, input.style, input.groupId),
    PUBLISH_DETAILS_MAX,
  );
  return { title, description, details };
}

export async function generateSeedCarousel(input: {
  actorId: string;
  batchId: string;
  style: string;
  topic: string;
  language: SeedLanguage;
  slidesCount: number;
}): Promise<SeedItem> {
  const style = toCatalogAiStyleId(input.style);
  if (!style || !AI_STYLE_IDS.includes(style)) {
    throw new AdminHttpError(400, "INVALID", "Unknown catalog style");
  }
  const topic = input.topic.trim().slice(0, 2000);
  if (topic.length < 2) {
    throw new AdminHttpError(400, "INVALID", "Topic is required");
  }

  const existing = await findSeedByBatchStyle(input.batchId, style);
  if (existing) {
    const canvas = await prisma.canvas.findFirst({
      where: { id: existing.id, trashedAt: null },
      select: { id: true, title: true, createdAt: true, canvasJSON: true },
    });
    const meta = canvas ? readAdminSeed(canvas.canvasJSON) : null;
    if (canvas && meta) {
      return toSeedItem(
        canvas.id,
        canvas.title,
        canvas.createdAt,
        canvas.canvasJSON,
        meta,
      );
    }
  }

  if (generatingActors.has(input.actorId)) {
    throw new AdminHttpError(409, "BUSY", "A seed generation is already running");
  }
  generatingActors.add(input.actorId);
  try {
    const built = await buildDocumentFromGeneration({
      topic,
      language: input.language,
      slidesCount: Math.min(SEED_SLIDES_MAX, Math.max(1, input.slidesCount)),
      styleName: style,
      brand: null,
      userId: input.actorId,
    });
    const copy = autofillCopy({
      topic,
      generatedTitle: built.title,
      style,
      groupId: built.historyItem.id,
      slides: built.slidesContent,
    });
    const frames = listCanvasFramePreviews(built.document, copy.title);
    const previewUrls = frames
      .map((frame) => frame.preview)
      .filter(Boolean)
      .slice(0, 8);
    const meta: AdminSeedMeta = {
      kind: ADMIN_SEED_KIND,
      batchId: input.batchId,
      actorId: input.actorId,
      style,
      topic,
      language: input.language,
      title: copy.title,
      description: copy.description,
      details: copy.details,
      publicWorkId: null,
      groupId: built.historyItem.id,
      previewUrls:
        previewUrls.length > 0 ? previewUrls : built.historyItem.previewUrls,
    };
    const canvas = await prisma.canvas.create({
      data: {
        userId: input.actorId,
        title: draftCanvasTitle(copy.title, "Seed carousel"),
        isPublic: false,
        canvasJSON: withSeedMeta(built.document, meta),
      },
      select: { id: true, title: true, createdAt: true, canvasJSON: true },
    });
    touchStudioCache(CacheTag.canvases, canvasCacheTag(canvas.id));
    return toSeedItem(
      canvas.id,
      canvas.title,
      canvas.createdAt,
      canvas.canvasJSON,
      meta,
    );
  } catch (error) {
    if (error instanceof AdminHttpError) throw error;
    const message =
      error instanceof Error && error.message.trim()
        ? error.message.trim()
        : "Generation failed";
    throw new AdminHttpError(502, "GENERATE", message.slice(0, 240));
  } finally {
    generatingActors.delete(input.actorId);
  }
}

export async function patchSeedCarousel(
  id: string,
  patch: { title?: string; description?: string | null; details?: string | null },
): Promise<SeedItem> {
  const canvas = await prisma.canvas.findFirst({
    where: { id, trashedAt: null },
    select: { id: true, title: true, createdAt: true, canvasJSON: true },
  });
  const meta = canvas ? readAdminSeed(canvas.canvasJSON) : null;
  if (!canvas || !meta) {
    throw new AdminHttpError(404, "NOT_FOUND", "Seed carousel not found");
  }
  const next: AdminSeedMeta = {
    ...meta,
    title:
      patch.title !== undefined
        ? clipPublishTitle(patch.title, meta.title)
        : meta.title,
    description:
      patch.description !== undefined
        ? clipPublishText(patch.description)
        : meta.description,
    details:
      patch.details !== undefined
        ? clipPublishText(
            composePublishDetails(patch.details, meta.style, meta.groupId),
          )
        : meta.details,
  };
  const updated = await prisma.canvas.update({
    where: { id: canvas.id },
    data: {
      title: draftCanvasTitle(next.title, canvas.title),
      canvasJSON: withSeedMeta(canvas.canvasJSON, next),
    },
    select: { id: true, title: true, createdAt: true, canvasJSON: true },
  });
  return toSeedItem(
    updated.id,
    updated.title,
    updated.createdAt,
    updated.canvasJSON,
    next,
  );
}

async function rasterSeedFrames(canvasJSON: unknown, title: string) {
  const frames = listCanvasFramePreviews(canvasJSON, title);
  const items: Array<{
    objectId: string;
    title: string;
    previewDataUrl: string;
    width: number | null;
    height: number | null;
  }> = [];
  for (const frame of frames) {
    const previewDataUrl = await rasterSeedPreview(frame.preview);
    if (!previewDataUrl) continue;
    items.push({
      objectId: frame.objectId,
      title: clipPublishTitle(frame.title, "slide"),
      previewDataUrl,
      width: frame.width,
      height: frame.height,
    });
  }
  return items;
}

export async function publishSeedCarousels(
  actorId: string,
  ids: string[],
): Promise<Array<{ id: string; publicWorkId: string }>> {
  const unique = [...new Set(ids.map((id) => id.trim()).filter(Boolean))].slice(
    0,
    SEED_PUBLISH_MAX,
  );
  if (unique.length === 0) {
    throw new AdminHttpError(400, "INVALID", "Select at least one carousel");
  }

  const published: Array<{ id: string; publicWorkId: string }> = [];
  for (const id of unique) {
    const canvas = await prisma.canvas.findFirst({
      where: { id, trashedAt: null, blockedAt: null },
      select: {
        id: true,
        title: true,
        userId: true,
        canvasJSON: true,
      },
    });
    const meta = canvas ? readAdminSeed(canvas.canvasJSON) : null;
    if (!canvas || !meta) {
      throw new AdminHttpError(404, "NOT_FOUND", `Seed carousel not found: ${id}`);
    }
    if (meta.publicWorkId) {
      published.push({ id: canvas.id, publicWorkId: meta.publicWorkId });
      continue;
    }

    const items = await rasterSeedFrames(canvas.canvasJSON, meta.title);
    if (items.length === 0) {
      throw new AdminHttpError(
        422,
        "PREVIEW",
        `No publishable slide previews for ${meta.style}`,
      );
    }
    const details = clipPublishText(
      composePublishDetails(meta.details, meta.style, meta.groupId),
    );
    const cover = items[0]!;
    const payload = {
      layout: "carousel" as const,
      kind: "canvas" as const,
      title: clipPublishTitle(meta.title, meta.topic),
      description: clipPublishText(meta.description),
      details,
      style: meta.style,
      coverDataUrl: cover.previewDataUrl,
      width: cover.width,
      height: cover.height,
      itemCount: items.length,
      objectIds: items.map((item) => item.objectId),
      items: items.map((item) => ({
        objectId: item.objectId,
        title: item.title,
        previewDataUrl: item.previewDataUrl,
        mediaDataUrl: null,
        width: item.width,
        height: item.height,
      })),
      moderationStatus: "APPROVED" as const,
      moderatedAt: new Date(),
      moderatedById: actorId,
    };

    const existingWork = await prisma.publicWork.findFirst({
      where: { canvasId: canvas.id, layout: "carousel" },
      select: { id: true },
    });
    const work = existingWork
      ? await prisma.publicWork.update({
          where: { id: existingWork.id },
          data: payload,
          select: { id: true },
        })
      : await prisma.publicWork.create({
          data: {
            userId: canvas.userId,
            canvasId: canvas.id,
            ...payload,
          },
          select: { id: true },
        });

    const nextMeta: AdminSeedMeta = { ...meta, publicWorkId: work.id };
    await prisma.canvas.update({
      where: { id: canvas.id },
      data: {
        isPublic: true,
        canvasJSON: withSeedMeta(canvas.canvasJSON, nextMeta),
      },
    });
    published.push({ id: canvas.id, publicWorkId: work.id });
    touchStudioCache(
      CacheTag.canvases,
      canvasCacheTag(canvas.id),
      CacheTag.publicFeed,
    );
  }
  return published;
}
