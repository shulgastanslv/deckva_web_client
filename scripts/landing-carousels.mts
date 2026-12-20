import { mkdir } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import sharp from "sharp";
import { landingCarousels } from "../lib/landing-carousels";

const root = process.argv[2] ?? "../motion";
for (const { id, slides } of landingCarousels) {
  await mkdir(join("public", dirname(slides[0])), { recursive: true });
  for (const slide of slides) {
    const input = join(root, id, `${basename(slide, ".webp")}.jpg`);
    const image = sharp(input).rotate().resize({ width: 1080, withoutEnlargement: true });
    const { width, height, size } = await image.webp({ quality: 88 }).toFile(join("public", slide));
    console.log(slide, width, height, size);
  }
}
