import { revalidateTag, updateTag } from "next/cache";

import { CacheTag, canvasCacheTag } from "@/lib/keys";

function expireStudioTag(tag: string) {
  try {
    updateTag(tag);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (!message.includes("Server Action")) throw error;
    revalidateTag(tag, { expire: 0 });
  }
}

export function touchStudioCache(
  ...tags: Array<CacheTag | ReturnType<typeof canvasCacheTag>>
): void {
  for (const tag of tags) {
    expireStudioTag(tag);
  }
}
