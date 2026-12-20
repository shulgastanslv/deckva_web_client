import { mkdir, writeFile } from "node:fs/promises";
import nextEnv from "@next/env";
import sharp from "sharp";
import { postToolsImage } from "../lib/tools/client";

// Process only the two public demo photos. No user uploads or browser sessions.
nextEnv.loadEnvConfig(process.cwd(), true);
if (!process.env.DECKVA_TOOLS_URL) throw new Error("Set DECKVA_TOOLS_URL first");
const dir = ".next/landing-kit/photos";
await mkdir(dir, { recursive: true });
for (const [tool, photo, width] of [
  ["remove-bg", "pear-study", 800],
  ["upscale", "blue-muse", 320],
] as const) {
  const source = await sharp(`public/blog/${photo}.webp`).resize(width).png().toBuffer();
  const result = await postToolsImage(
    `/api/${tool}`,
    `data:image/png;base64,${source.toString("base64")}`,
    tool === "upscale" ? { scale: "2" } : undefined,
    { label: tool },
  );
  const output = Buffer.from(result.split(",")[1], "base64");
  const info = await sharp(output).metadata();
  if (tool === "upscale" ? info.width !== width * 2 : !info.hasAlpha) {
    throw new Error(`Unexpected ${tool} output`);
  }
  await writeFile(`${dir}/${tool}.png`, source);
  await sharp(output).png().toFile(`${dir}/${tool}-result.png`);
  console.log(tool, info.width, info.height);
}
