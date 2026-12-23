import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  ChatCommandKind,
  isBuiltinFormatCommand,
  localizeBuiltinCommands,
  resolveAgentFormat,
  type ChatCommand,
} from "@/lib/studio/chat-commands";
import { styleCommandsForFormat } from "@/lib/studio/ai-style-command";

const copy = {
  cmdImage: "Image",
  cmdImageHint: "h",
  cmdVideo: "Video",
  cmdVideoHint: "h",
  cmdCarousel: "Carousel",
  cmdCarouselHint: "h",
  cmdPresentation: "Presentation",
  cmdPresentationHint: "h",
  cmdAd: "Ad",
  cmdAdHint: "h",
  cmdReel: "Reel",
  cmdReelHint: "h",
  cmdText: "Post",
  cmdTextHint: "h",
};

describe("format skills", () => {
  it("lists every generation format as a builtin skill", () => {
    const commands = localizeBuiltinCommands((key) => copy[key]);
    assert.deepEqual(
      commands.map((cmd) => cmd.kind),
      [
        ChatCommandKind.Image,
        ChatCommandKind.Video,
        ChatCommandKind.Carousel,
        ChatCommandKind.Presentation,
        ChatCommandKind.Ad,
        ChatCommandKind.Reel,
        ChatCommandKind.Text,
      ],
    );
    assert.equal(
      commands.every((cmd) => isBuiltinFormatCommand(cmd)),
      true,
    );
  });

  it("does not treat catalog styles as format skills", () => {
    const style: ChatCommand = {
      id: "style-s_faq",
      kind: ChatCommandKind.Style,
      title: "FAQ",
      slash: "faq",
      styleName: "s_faq",
    };
    assert.equal(isBuiltinFormatCommand(style), false);
  });

  it("keeps chip commands as generation formats only", () => {
    const chips = localizeBuiltinCommands((key) => copy[key]);
    assert.equal(
      chips.every((cmd) => isBuiltinFormatCommand(cmd)),
      true,
    );
    assert.equal(
      chips.some((cmd) => Boolean(cmd.styleName)),
      false,
    );
  });

  it("filters catalog styles by the selected generation format", () => {
    const styles: ChatCommand[] = [
      {
        id: "style-s_faq",
        kind: ChatCommandKind.Style,
        title: "FAQ",
        slash: "faq",
        styleName: "s_faq",
      },
      {
        id: "style-p_pitch",
        kind: ChatCommandKind.Style,
        title: "Pitch",
        slash: "pitch",
        styleName: "p_pitch",
      },
      {
        id: "style-c_offer",
        kind: ChatCommandKind.Style,
        title: "Offer",
        slash: "offer",
        styleName: "c_offer",
      },
    ];
    assert.deepEqual(
      styleCommandsForFormat(styles, "carousel").map((cmd) => cmd.styleName),
      ["s_faq"],
    );
    assert.deepEqual(
      styleCommandsForFormat(styles, "presentation").map((cmd) => cmd.styleName),
      ["p_pitch"],
    );
    assert.deepEqual(
      styleCommandsForFormat(styles, "ad").map((cmd) => cmd.styleName),
      ["c_offer"],
    );
  });

  it("reads the generation format from the selected skill", () => {
    const commands = localizeBuiltinCommands((key) => copy[key]);
    const reel = commands.find((cmd) => cmd.kind === ChatCommandKind.Reel) ?? null;
    const presentationStyle: ChatCommand = {
      id: "style-p_pitch",
      kind: ChatCommandKind.Style,
      title: "Pitch",
      slash: "pitch",
      styleName: "p_pitch",
      runKind: "presentation",
    };
    assert.equal(resolveAgentFormat(null), "auto");
    assert.equal(resolveAgentFormat(reel), "reel");
    assert.equal(resolveAgentFormat(presentationStyle), "presentation");
  });
});
