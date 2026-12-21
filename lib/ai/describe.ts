import { fetchAiJson } from "@/lib/ai/client";
import { asRecord } from "@/lib/ai/json";

export type DescribedImage = {
  name: string;
  dataUrl: string;
  title: string;
  description: string;
  details: string;
};

/** Ask deckva_ai to describe images through OpenRouter. */
export async function describeImagesUpstream(
  images: Array<{ name: string; dataUrl: string }>,
  language = "ru",
): Promise<DescribedImage[]> {
  const payload = await fetchAiJson(
    "/describe",
    { images, language },
    { timeoutMs: 120_000, label: "Image describe" },
  );
  const root = asRecord(payload);
  const rows = Array.isArray(root?.items) ? root.items : [];
  return rows.map((row, index) => {
    const item = asRecord(row) ?? {};
    const fallback = images[index];
    return {
      name: typeof item.name === "string" ? item.name : fallback?.name || "image",
      dataUrl:
        typeof item.dataUrl === "string"
          ? item.dataUrl
          : fallback?.dataUrl || "",
      title: typeof item.title === "string" ? item.title : "Untitled image",
      description:
        typeof item.description === "string" ? item.description : "",
      details: typeof item.details === "string" ? item.details : "",
    };
  });
}
