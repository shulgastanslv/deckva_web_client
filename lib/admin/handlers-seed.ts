import { z } from "zod";

import { writeAudit } from "@/lib/admin/audit";
import { AdminHttpError } from "@/lib/admin/errors";
import type { StaffActor } from "@/lib/admin/guard";
import { recordGenerationJob } from "@/lib/admin/jobs";
import { clientIp, clientUa, readJson } from "@/lib/admin/request";
import { hasPermission } from "@/lib/admin/roles";
import {
  generateSeedCarousel,
  listSeedCarousels,
  parseSeedTopics,
  patchSeedCarousel,
  planSeedItems,
  publishSeedCarousels,
  SEED_SLIDES_MAX,
} from "@/lib/admin/seed-carousels";
import { toCatalogAiStyleId } from "@/lib/studio/style-keys";

type Ctx = {
  request: Request;
  url: URL;
  parts: string[];
  actor: StaffActor;
};

function ok(data: unknown) {
  return Response.json({ success: true, ...(data as object) });
}

function needSeed(actor: StaffActor) {
  if (!hasPermission(actor.role, "seed.write")) {
    throw new AdminHttpError(403, "FORBIDDEN", "Insufficient permission");
  }
}

const generateSchema = z.object({
  batchId: z.string().trim().regex(/^[a-zA-Z0-9_-]{8,64}$/),
  style: z.string().trim().min(1).max(80),
  topic: z.string().trim().min(2).max(2000),
  language: z.enum(["ru", "en", "be"]).default("ru"),
  slidesCount: z.number().int().min(1).max(SEED_SLIDES_MAX).default(6),
});

const planSchema = z.object({
  topics: z.string().max(24_000).default(""),
  language: z.enum(["ru", "en", "be"]).default("ru"),
});

const patchSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  details: z.string().trim().max(2000).nullable().optional(),
});

const publishSchema = z.object({
  ids: z.array(z.string().trim().min(1).max(64)).min(1).max(36),
});

const SEED_GENERATE_WINDOW_MS = 15 * 60_000;
const SEED_GENERATE_LIMIT = 36;
const seedBuckets = new Map<string, { count: number; resetAt: number }>();

function assertSeedGenerateLimit(actorId: string) {
  const now = Date.now();
  const current = seedBuckets.get(actorId);
  if (!current || current.resetAt < now) {
    seedBuckets.set(actorId, {
      count: 1,
      resetAt: now + SEED_GENERATE_WINDOW_MS,
    });
    return;
  }
  current.count += 1;
  if (current.count > SEED_GENERATE_LIMIT) {
    throw new AdminHttpError(429, "RATE_LIMIT", "Too many seed generations");
  }
}

async function audit(
  ctx: Ctx,
  action: string,
  entityId: string | null,
  after?: unknown,
) {
  await writeAudit({
    actorId: ctx.actor.id,
    action,
    entityKind: "seedCarousel",
    entityId,
    after,
    ip: clientIp(ctx.request),
    userAgent: clientUa(ctx.request),
  });
}

export async function handleSeed(ctx: Ctx, method: string) {
  needSeed(ctx.actor);
  const id = ctx.parts[1];
  const action = ctx.parts[2];

  if (method === "GET" && !id) {
    const batchId = ctx.url.searchParams.get("batchId")?.trim() || null;
    if (batchId && !/^[a-zA-Z0-9_-]{8,64}$/.test(batchId)) {
      throw new AdminHttpError(400, "INVALID", "Invalid batch id");
    }
    return ok(await listSeedCarousels(batchId));
  }

  if (method === "POST" && id === "plan") {
    const body = planSchema.parse(await readJson(ctx.request));
    const topics = parseSeedTopics(body.topics);
    return ok({
      topics,
      items: planSeedItems(topics, body.language),
    });
  }

  if (method === "POST" && id === "generate") {
    assertSeedGenerateLimit(ctx.actor.id);
    const body = generateSchema.parse(await readJson(ctx.request));
    const style = toCatalogAiStyleId(body.style);
    if (!style) {
      throw new AdminHttpError(400, "INVALID", "Unknown catalog style");
    }
    const started = Date.now();
    try {
      const item = await generateSeedCarousel({
        actorId: ctx.actor.id,
        batchId: body.batchId,
        style,
        topic: body.topic,
        language: body.language,
        slidesCount: body.slidesCount,
      });
      await recordGenerationJob({
        userId: ctx.actor.id,
        kind: "admin-seed",
        status: "SUCCESS",
        modelId: style,
        topic: body.topic,
        canvasId: item.id,
        durationMs: Date.now() - started,
      });
      await audit(ctx, "seed.generate", item.id, {
        batchId: body.batchId,
        style,
        topic: body.topic,
      });
      return ok({ item });
    } catch (error) {
      const message =
        error instanceof AdminHttpError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Generation failed";
      await recordGenerationJob({
        userId: ctx.actor.id,
        kind: "admin-seed",
        status: "FAILED",
        modelId: style,
        topic: body.topic,
        durationMs: Date.now() - started,
        error: message,
      });
      throw error;
    }
  }

  if (method === "POST" && id === "publish") {
    const body = publishSchema.parse(await readJson(ctx.request));
    const published = await publishSeedCarousels(ctx.actor.id, body.ids);
    await audit(ctx, "seed.publish", published[0]?.publicWorkId ?? null, {
      ids: body.ids,
      published,
    });
    return ok({ published });
  }

  if (method === "PATCH" && id && !action) {
    const body = patchSchema.parse(await readJson(ctx.request));
    const item = await patchSeedCarousel(id, body);
    await audit(ctx, "seed.update", id, body);
    return ok({ item });
  }

  throw new AdminHttpError(405, "METHOD", "Unsupported");
}
