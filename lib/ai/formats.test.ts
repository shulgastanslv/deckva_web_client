import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  defaultSlidesCount,
  formatBusyLabelKey,
  formatFrameSize,
  formatPlacesOnCanvas,
  formatTraceLabelKey,
  formatUsesCatalogStyles,
  formatUsesSlideFrames,
  lockRequestedFormat,
} from "@/lib/ai/formats";
import { composeGeneratedTextPost } from "@/lib/ai/text-post";
import {
  isReadyBriefMessage,
  withoutReadyBriefMessages,
} from "@/lib/studio/chat-message";
import { ChatMessageRole } from "@/lib/studio/chat-types";

describe("format placeholders", () => {
  it("uses a distinct canvas size per format", () => {
    assert.deepEqual(formatFrameSize("carousel"), { width: 1080, height: 1350 });
    assert.deepEqual(formatFrameSize("presentation"), {
      width: 1920,
      height: 1080,
    });
    assert.deepEqual(formatFrameSize("ad"), { width: 1080, height: 1080 });
    assert.deepEqual(formatFrameSize("reel"), { width: 1080, height: 1920 });
    assert.deepEqual(formatFrameSize("video"), { width: 1080, height: 1920 });
    assert.deepEqual(formatFrameSize("image"), { width: 1080, height: 1440 });
  });

  it("uses one frame for single-asset formats", () => {
    assert.equal(defaultSlidesCount("image"), 1);
    assert.equal(defaultSlidesCount("ad"), 1);
    assert.equal(defaultSlidesCount("presentation"), 8);
    assert.equal(defaultSlidesCount("carousel"), 6);
  });

  it("picks format-specific thinking copy", () => {
    assert.equal(formatBusyLabelKey("presentation"), "busyPresentation");
    assert.equal(formatTraceLabelKey("reel"), "traceGenerateReel");
    assert.equal(formatTraceLabelKey("auto"), "traceGenerateAuto");
  });

  it("keeps an explicit skill format even if analyze returns carousel", () => {
    assert.equal(lockRequestedFormat("reel", "carousel"), "reel");
    assert.equal(lockRequestedFormat("auto", "carousel"), "carousel");
    assert.equal(lockRequestedFormat("auto", "nope"), "auto");
  });

  it("places posts and ads without slide frames", () => {
    assert.equal(formatPlacesOnCanvas("text"), true);
    assert.equal(formatPlacesOnCanvas("auto"), false);
    assert.equal(formatPlacesOnCanvas("carousel"), true);
    assert.equal(formatPlacesOnCanvas("presentation"), true);
    assert.equal(formatPlacesOnCanvas("ad"), true);
    assert.equal(formatPlacesOnCanvas("reel"), true);
    assert.equal(formatPlacesOnCanvas("image"), true);
    assert.equal(formatPlacesOnCanvas("video"), true);
    assert.equal(formatUsesSlideFrames("text"), false);
    assert.equal(formatUsesSlideFrames("ad"), false);
    assert.equal(formatUsesSlideFrames("carousel"), true);
    assert.equal(formatUsesSlideFrames("presentation"), true);
    assert.equal(formatUsesCatalogStyles("carousel"), true);
    assert.equal(formatUsesCatalogStyles("presentation"), true);
    assert.equal(formatUsesCatalogStyles("ad"), true);
    assert.equal(formatUsesCatalogStyles("reel"), false);
    assert.equal(formatUsesCatalogStyles("text"), false);
  });

  it("assembles a chat post from generator copy", () => {
    const post = composeGeneratedTextPost({
      title: "Запуск",
      content: {
        headline: "Запуск",
        primary: "Короткий текст поста.",
        caption: "Короткий текст поста.",
      },
      assist: {
        caption: "Короткий текст поста.",
        hashtags: ["#deckva"],
        cta: "",
        hooks: [],
      },
    });
    assert.equal(post.includes("Запуск"), true);
    assert.equal(post.includes("Короткий текст поста."), true);
    assert.equal(post.includes("#deckva"), true);
  });
});

describe("ready brief messages", () => {
  it("hides a ready brief when there is no clarifying question", () => {
    const ready = {
      id: "a1",
      role: ChatMessageRole.Assistant,
      content: "Можно генерировать.",
      readyToGenerate: true,
    };
    const question = {
      id: "a2",
      role: ChatMessageRole.Assistant,
      content: "Для какой аудитории?",
      suggestions: ["Новички"],
      readyToGenerate: false,
    };
    assert.equal(isReadyBriefMessage(ready), true);
    assert.equal(isReadyBriefMessage(question), false);
    assert.deepEqual(withoutReadyBriefMessages([ready, question]), [question]);
  });
});
