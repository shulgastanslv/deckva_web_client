"use server";

import { z } from "zod";

import { requireUserId } from "@/lib/auth/session";
import { getMessages } from "@/lib/messages";
import { postToolsImage, postToolsJson } from "@/lib/tools/client";

type ActionResult<T extends object = object> =
  | ({ success: true } & T)
  | { success: false; error: string };

const dataUrlSchema = z
  .string()
  .min(32)
  .max(30_000_000)
  .refine((value) => value.startsWith("data:image/"), "Invalid image");

const removeBgSchema = z.object({
  dataUrl: dataUrlSchema,
});

const upscaleSchema = z.object({
  dataUrl: dataUrlSchema,
  scale: z.union([z.literal(2), z.literal(3), z.literal(4)]).default(2),
});

const magicLayerSchema = z.object({
  dataUrl: dataUrlSchema,
});

const magicLayerItemSchema = z.object({
  name: z.string(),
  index: z.number().int(),
  left: z.number(),
  top: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  data_url: z.string().min(1).optional(),
  url: z.string().min(1).optional(),
});

const magicLayerPayloadSchema = z.object({
  width: z.number().positive(),
  height: z.number().positive(),
  layers: z.array(magicLayerItemSchema).min(1),
});

export type MagicLayerItem = {
  name: string;
  index: number;
  left: number;
  top: number;
  width: number;
  height: number;
  dataUrl: string;
};

export async function removeBackgroundAction(
  input: z.infer<typeof removeBgSchema>,
): Promise<ActionResult<{ dataUrl: string }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = removeBgSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const dataUrl = await postToolsImage(
      "/api/remove-bg",
      parsed.data.dataUrl,
      undefined,
      { label: "Remove background", timeoutMs: 180_000 },
    );
    return { success: true, dataUrl };
  } catch (err) {
    console.error("removeBackgroundAction error:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : messages.errors.generic,
    };
  }
}

export async function upscaleImageAction(
  input: z.infer<typeof upscaleSchema>,
): Promise<ActionResult<{ dataUrl: string }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = upscaleSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const dataUrl = await postToolsImage(
      "/api/upscale",
      parsed.data.dataUrl,
      { scale: String(parsed.data.scale) },
      { label: "Upscale", timeoutMs: 180_000 },
    );
    return { success: true, dataUrl };
  } catch (err) {
    console.error("upscaleImageAction error:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : messages.errors.generic,
    };
  }
}

export async function magicLayerAction(
  input: z.infer<typeof magicLayerSchema>,
): Promise<
  ActionResult<{
    width: number;
    height: number;
    layers: MagicLayerItem[];
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const parsed = magicLayerSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: messages.errors.generic };
    }

    const raw = await postToolsJson<unknown>(
      "/api/magic-layer",
      parsed.data.dataUrl,
      { format: "json", include_data_url: "true" },
      { label: "Magic layer", timeoutMs: 240_000 },
    );

    const payload = magicLayerPayloadSchema.safeParse(raw);
    if (!payload.success) {
      return { success: false, error: messages.errors.generic };
    }

    const layers: MagicLayerItem[] = [];
    for (const layer of payload.data.layers) {
      const dataUrl = layer.data_url?.trim() || layer.url?.trim();
      if (!dataUrl) continue;
      layers.push({
        name: layer.name,
        index: layer.index,
        left: layer.left,
        top: layer.top,
        width: layer.width,
        height: layer.height,
        dataUrl,
      });
    }

    if (layers.length === 0) {
      return { success: false, error: messages.errors.generic };
    }

    return {
      success: true,
      width: payload.data.width,
      height: payload.data.height,
      layers,
    };
  } catch (err) {
    console.error("magicLayerAction error:", err);
    return {
      success: false,
      error: err instanceof Error ? err.message : messages.errors.generic,
    };
  }
}
