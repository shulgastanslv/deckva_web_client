import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  ChatCommandKind,
  isBuiltinFormatCommand,
  localizeBuiltinCommands,
  mergeSkillChips,
  type ChatCommand,
} from "@/lib/studio/chat-commands";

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

  it("puts format skills before style chips", () => {
    const builtins = localizeBuiltinCommands((key) => copy[key]);
    const styles: ChatCommand[] = [
      {
        id: "style-s_faq",
        kind: ChatCommandKind.Style,
        title: "FAQ",
        slash: "faq",
        styleName: "s_faq",
      },
    ];
    const chips = mergeSkillChips(builtins, styles);
    assert.equal(chips[0]?.kind, ChatCommandKind.Image);
    assert.equal(chips.at(-1)?.styleName, "s_faq");
    assert.equal(chips.length, builtins.length + 1);
  });
});
