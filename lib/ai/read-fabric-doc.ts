import { readFile } from "node:fs/promises";
import path from "node:path";

import type { GenerateCarouselResult } from "@/lib/ai/types";

/** Read `fabric.json` written next to rendered slides in the AI out directory. */
export async function readFabricExport(
  result: GenerateCarouselResult,
): Promise<unknown | null> {
  const candidates: string[] = [];
  if (result.runId) {
    candidates.push(path.join(result.runId, "fabric.json"));
  }
  for (const slidePath of result.slidePaths) {
    candidates.push(path.join(path.dirname(slidePath), "fabric.json"));
  }

  const seen = new Set<string>();
  for (const candidate of candidates) {
    if (!candidate || seen.has(candidate)) continue;
    seen.add(candidate);
    try {
      const raw = await readFile(candidate, "utf8");
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === "object") return parsed;
    } catch {
      /* try next */
    }
  }
  return null;
}
