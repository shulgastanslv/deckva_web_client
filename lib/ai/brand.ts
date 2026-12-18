import { fetchAiJson } from "@/lib/ai/client";
import { asRecord } from "@/lib/ai/json";

export type AiBrandKitPayload = {
  name: string;
  colors: {
    bg: string;
    text: string;
    accent: string;
    surface: string;
  };
  fonts: {
    display: string;
    body: string;
  };
};

export type ApplyBrandResult = {
  content: Record<string, unknown>;
  fabric: unknown;
  brand: string | null;
};

/** Apply structured brand kit via deckva_ai `POST /brand/apply`. */
export async function applyBrandKitUpstream(
  content: Record<string, unknown>,
  brandKit: AiBrandKitPayload,
): Promise<ApplyBrandResult> {
  const payload = await fetchAiJson(
    "/brand/apply",
    {
      content,
      brand_kit: brandKit,
    },
    { timeoutMs: 60_000, label: "Brand kit apply" },
  );
  const root = asRecord(payload);
  if (!root) throw new Error("Brand kit apply returned empty response");
  const contentOut = asRecord(root.content);
  if (!contentOut) throw new Error("Brand kit apply missing content");
  return {
    content: contentOut,
    fabric: root.fabric ?? null,
    brand:
      typeof root.brand === "string" && root.brand.trim()
        ? root.brand.trim()
        : null,
  };
}
