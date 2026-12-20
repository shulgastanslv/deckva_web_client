import { readFile } from "node:fs/promises";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { CaptureStudio } from "./studio";

export const metadata = { robots: { index: false, follow: false } };

async function photo(name: string) {
  const bytes = await readFile(`.next/landing-kit/photos/${name}.png`);
  return `data:image/png;base64,${bytes.toString("base64")}`;
}

export default async function CapturePage({
  searchParams,
}: {
  searchParams: Promise<{ scene?: string }>;
}) {
  if (process.env.NODE_ENV !== "development" || process.env.DECKVA_CAPTURE !== "1") {
    notFound();
  }
  const request = await headers();
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(request.get("host") ?? "") ||
      request.get("cookie")?.includes("next-auth.session-token")) {
    notFound();
  }

  const { scene = "home" } = await searchParams;
  if (scene === "remove-bg" || scene === "upscale") {
    const [source, result] = await Promise.all([photo(scene), photo(`${scene}-result`)]);
    return <CaptureStudio scene={scene} source={source} result={result} />;
  }
  if (!["home", "editor", "mobile", "effects", "export"].includes(scene)) notFound();
  return <CaptureStudio scene={scene} />;
}
