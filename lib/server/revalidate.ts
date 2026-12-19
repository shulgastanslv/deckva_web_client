import { updateTag } from "next/cache";

import { CacheTag, canvasCacheTag } from "@/lib/keys";

export function touchStudioCache(
  ...tags: Array<CacheTag | ReturnType<typeof canvasCacheTag>>
): void {
  for (const tag of tags) {
    updateTag(tag);
  }
}
