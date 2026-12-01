"use server";

import {
  magicLayerImage as magicLayerUpstream,
  removeImageBackground as removeBgUpstream,
  upscaleImage as upscaleUpstream,
  type MagicLayerResult,
  type UpscaleScale,
} from "@/lib/image/deckva-tools";

export type { MagicLayerResult, UpscaleScale };

/**
 * One object arg (not positional strings): React Flight counts multi-arg
 * string lengths against ~1e6 and throws "Maximum array nesting exceeded"
 * on large data-URL backgrounds — even when bodySizeLimit still has room.
 */
export type UpscaleImageInput = {
  source: string;
  scale?: UpscaleScale;
};

/** Auth: proxy (studio). */
export async function removeImageBackground(source: string): Promise<string> {
  return removeBgUpstream(source);
}

/** Auth: proxy (studio). */
export async function upscaleImage(
  input: UpscaleImageInput,
): Promise<{ dataUrl: string }> {
  const dataUrl = await upscaleUpstream(input.source, input.scale ?? 2);
  return { dataUrl };
}

/** Auth: proxy (studio). */
export async function magicLayerImage(source: string): Promise<MagicLayerResult> {
  return magicLayerUpstream(source);
}
