import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { clipAgentFiles, isAgentDocumentFile } from "@/lib/ai/files";
import { parseAgentFormat } from "@/lib/ai/formats";
import { parseGenerateResponse } from "@/lib/ai/parse-generate";
import { infinityDocumentFromFabricExport } from "@/lib/infinity/from-slides";
import { toCatalogAiStyleId } from "@/lib/studio/style-keys";

describe("agent client parsers", () => {
  it("keeps presentation and creative style ids", () => {
    assert.equal(toCatalogAiStyleId("p_pitch"), "p_pitch");
    assert.equal(toCatalogAiStyleId("c_offer"), "c_offer");
    assert.equal(toCatalogAiStyleId("faq"), "s_faq");
  });

  it("reads agent generate payloads", () => {
    const result = parseGenerateResponse(
      {
        format: "presentation",
        language: "ru",
        style: "p_pitch",
        content: {
          meta: { title: "Питч", style: "p_pitch" },
          slides: [{ heading: "Проблема", about: "Коротко" }],
        },
        fabric: {
          slides: [
            {
              width: 1920,
              height: 1080,
              objects: [],
              background: "#fff",
            },
          ],
        },
        assist: { caption: "Готово", hashtags: ["#питч"], cta: "Дальше", hooks: ["Питч"] },
      },
      "питч",
    );
    assert.equal(result.format, "presentation");
    assert.equal(result.style, "p_pitch");
    assert.equal(result.assist?.caption, "Готово");
    const doc = infinityDocumentFromFabricExport(result.fabricDoc);
    const frame = doc?.objects.find((obj) => obj.infinityKind === "frame");
    assert.equal(frame?.width, 1920);
    assert.equal(frame?.height, 1080);
  });

  it("spaces presentation frames by their own width", () => {
    const doc = infinityDocumentFromFabricExport({
      slides: [
        { width: 1920, height: 1080, objects: [] },
        { width: 1920, height: 1080, objects: [] },
      ],
    });
    const frames = doc?.objects.filter((obj) => obj.infinityKind === "frame") ?? [];
    assert.equal(frames.length, 2);
    assert.equal(frames[0]?.left, 0);
    assert.equal(frames[1]?.left, 2000);
  });

  it("accepts document attachments and format names", () => {
    assert.equal(parseAgentFormat("reel"), "reel");
    assert.equal(parseAgentFormat("nope"), "auto");
    assert.equal(
      isAgentDocumentFile(new File(["a,b"], "sales.csv", { type: "text/csv" })),
      true,
    );
    assert.deepEqual(clipAgentFiles([{ name: "brief.md", text: "факты" }]), [
      { name: "brief.md", text: "факты" },
    ]);
  });
});
