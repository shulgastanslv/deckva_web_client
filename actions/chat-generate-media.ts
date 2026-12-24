"use server";

import { z } from "zod";

import {
  generateMediaUpstream,
  mediaResultUrls,
  pollMediaVideoUpstream,
} from "@/lib/ai/media";
import { urlToDataUrl } from "@/lib/ai/read-slide-images";
import {
  MEDIA_ASSET_MAX_DATA_URL,
  MEDIA_ASSET_MAX_PER_USER,
} from "@/lib/assets/media-asset-schema";
import { requireUserId } from "@/lib/auth/session";
import {
  generateChatMediaSchema,
  pollChatMediaVideoSchema,
} from "@/lib/canvas/generate-from-prompt-schema";
import { getMessages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { recordGenerationJob } from "@/lib/admin/jobs";
import {
  assertGenerationAllowed,
  generationLimitMessage,
} from "@/lib/generation-limit";
import type { Prisma } from "@/lib/generated/prisma/client";
import { CacheTag, studioEditorPath } from "@/lib/keys";
import { pushUserNotification } from "@/lib/notifications/push";
import { touchStudioCache } from "@/lib/server/revalidate";
import { MediaKind } from "@/lib/studio/chat-types";

import {
  type ActionResult,
  pipelineParseError,
} from "@/actions/chat-generate-shared";

export async function generateChatMedia(
  input: z.input<typeof generateChatMediaSchema>,
): Promise<
  ActionResult<{
    kind: "image" | "video";
    prompt: string;
    model: string;
    previewUrls: string[];
    jobId: string | null;
    status: string | null;
    messageId: string;
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const quota = await assertGenerationAllowed(userId);
    if (!quota.ok) {
      return {
        success: false,
        error: generationLimitMessage(
          messages.errors.generationLimitReached,
          quota.quota,
        ),
      };
    }

    const parsed = generateChatMediaSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: pipelineParseError(parsed.error.issues, messages),
      };
    }

    const canvas = await prisma.canvas.findFirst({
      where: { id: parsed.data.canvasId, userId },
      select: { id: true },
    });
    if (!canvas) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    const session = await prisma.canvasChatSession.findFirst({
      where: {
        id: parsed.data.sessionId,
        canvasId: canvas.id,
      },
      select: { id: true },
    });
    if (!session) {
      return { success: false, error: messages.errors.canvasNotFound };
    }

    await prisma.canvasChatMessage.create({
      data: {
        sessionId: session.id,
        role: "user",
        content: parsed.data.prompt,
        meta: {
          kind: "media_prompt",
          mediaKind: parsed.data.kind,
        } as Prisma.InputJsonValue,
      },
    });

    const result = await generateMediaUpstream({
      prompt: parsed.data.prompt,
      kind: parsed.data.kind,
      model: parsed.data.model,
      aspectRatio: parsed.data.aspectRatio,
      resolution: parsed.data.resolution,
      duration: parsed.data.duration,
      n: parsed.data.n,
    });

    const previewUrls =
      result.kind === "image" ? mediaResultUrls(result) : [];

    // Best-effort: stash generated stills into the studio media library.
    if (result.kind === "image" && previewUrls.length > 0) {
      try {
        const existing = await prisma.mediaAsset.count({ where: { userId } });
        let slots = Math.max(0, MEDIA_ASSET_MAX_PER_USER - existing);
        for (const [index, src] of previewUrls.entries()) {
          if (slots <= 0) break;
          const dataUrl = src.startsWith("data:image/")
            ? src
            : /^https?:\/\//i.test(src)
              ? await urlToDataUrl(src)
              : null;
          if (!dataUrl || dataUrl.length > MEDIA_ASSET_MAX_DATA_URL) continue;
          const mime =
            dataUrl.match(/^data:(image\/[a-z0-9.+-]+);base64,/i)?.[1] ??
            "image/png";
          await prisma.mediaAsset.create({
            data: {
              userId,
              name: `${parsed.data.prompt.slice(0, 48) || "Generated"} ${index + 1}`,
              dataUrl,
              mimeType: mime.toLowerCase(),
              tags: ["generated"],
            },
          });
          slots -= 1;
        }
      } catch (assetErr) {
        console.error("generateChatMedia asset stash error:", assetErr);
      }
    }

    const assistantRow = await prisma.canvasChatMessage.create({
      data: {
        sessionId: session.id,
        role: "generation",
        content: parsed.data.prompt,
        meta: {
          kind: "media",
          mediaKind: result.kind,
          model: result.model,
          previewUrls,
          jobId: result.jobId,
          status: result.status,
        } as Prisma.InputJsonValue,
      },
    });

    await prisma.canvasChatSession.update({
      where: { id: session.id },
      data: {
        updatedAt: new Date(),
        title: parsed.data.prompt.slice(0, 72),
      },
    });

    await recordGenerationJob({
      userId,
      kind: parsed.data.kind,
      status: "SUCCESS",
      topic: parsed.data.prompt,
      canvasId: canvas.id,
      modelId: result.model,
    });
    touchStudioCache(CacheTag.chats, CacheTag.assets);
    if (result.kind !== MediaKind.Video || previewUrls.length > 0) {
      await pushUserNotification({
        userId,
        kind: "generation",
        title: messages.notify.generationDone.title,
        body: messages.notify.generationDone.body,
        subject: parsed.data.prompt.slice(0, 72),
        href: studioEditorPath(canvas.id, session.id),
      });
    }
    return {
      success: true,
      kind: result.kind,
      prompt: result.prompt,
      model: result.model,
      previewUrls,
      jobId: result.jobId,
      status: result.status,
      messageId: assistantRow.id,
    };
  } catch (err) {
    console.error("generateChatMedia error:", err);
    return {
      success: false,
      error:
        err instanceof Error && err.message.trim()
          ? err.message.trim()
          : messages.errors.aiUnreachable,
    };
  }
}

export async function pollChatMediaVideo(
  input: z.infer<typeof pollChatMediaVideoSchema>,
): Promise<
  ActionResult<{
    jobId: string;
    status: string | null;
    urls: string[];
    error: unknown;
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = pollChatMediaVideoSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const status = await pollMediaVideoUpstream(parsed.data.jobId);
    if (
      status.urls.length > 0 &&
      parsed.data.canvasId &&
      parsed.data.sessionId
    ) {
      try {
        const canvas = await prisma.canvas.findFirst({
          where: { id: parsed.data.canvasId, userId },
          select: { id: true },
        });
        const session = canvas
          ? await prisma.canvasChatSession.findFirst({
              where: { id: parsed.data.sessionId, canvasId: canvas.id },
              select: { id: true },
            })
          : null;
        if (canvas && session) {
          try {
            const latest = await prisma.canvasChatMessage.findFirst({
              where: { sessionId: session.id, role: "generation" },
              orderBy: { createdAt: "desc" },
              select: { id: true, meta: true },
            });
            const meta =
              latest?.meta &&
              typeof latest.meta === "object" &&
              !Array.isArray(latest.meta)
                ? (latest.meta as Record<string, unknown>)
                : null;
            const jobId =
              typeof meta?.mediaJobId === "string"
                ? meta.mediaJobId
                : typeof meta?.jobId === "string"
                  ? meta.jobId
                  : null;
            if (latest && meta && jobId === parsed.data.jobId) {
              await prisma.canvasChatMessage.update({
                where: { id: latest.id },
                data: {
                  meta: {
                    ...meta,
                    previewUrls: status.urls,
                    mediaUrls: status.urls,
                    mediaKind: "video",
                  } as Prisma.InputJsonValue,
                },
              });
            }
          } catch (persistErr) {
            console.error("pollChatMediaVideo persist error:", persistErr);
          }
          const href = studioEditorPath(canvas.id, session.id);
          const subject = (parsed.data.prompt ?? "").trim().slice(0, 72);
          const title = messages.notify.generationDone.title.replaceAll(
            "{title}",
            subject || messages.notify.generationDone.title,
          );
          const recent = await prisma.notification.findFirst({
            where: {
              userId,
              kind: "generation",
              href,
              title,
              createdAt: { gte: new Date(Date.now() - 15 * 60 * 1000) },
            },
            select: { id: true },
          });
          if (!recent) {
            await pushUserNotification({
              userId,
              kind: "generation",
              title: messages.notify.generationDone.title,
              body: messages.notify.generationDone.body,
              subject: subject || messages.notify.generationDone.title,
              href,
            });
          }
        }
      } catch (notifyErr) {
        console.error("pollChatMediaVideo notify error:", notifyErr);
      }
    }
    return {
      success: true,
      jobId: status.jobId,
      status: status.status,
      urls: status.urls,
      error: status.error,
    };
  } catch (err) {
    console.error("pollChatMediaVideo error:", err);
    return {
      success: false,
      error:
        err instanceof Error && err.message.trim()
          ? err.message.trim()
          : messages.errors.aiUnreachable,
    };
  }
}
