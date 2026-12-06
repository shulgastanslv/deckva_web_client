"use server";

import { readdir } from "node:fs/promises";
import path from "node:path";

const IMAGE = /\.(png|jpe?g|webp|avif|gif)$/i;

/** Public files in `public/landing/community`, in name order. */
export async function listCommunityShots(): Promise<string[]> {
  const dir = path.join(process.cwd(), "public", "landing", "community");
  try {
    const names = await readdir(dir);
    return names
      .filter((name) => IMAGE.test(name))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      .map((name) => `/landing/community/${encodeURI(name)}`);
  } catch {
    return [];
  }
}
