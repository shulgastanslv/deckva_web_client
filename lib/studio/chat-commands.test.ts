import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  applyCommandToPrompt,
  BUILTIN_MEDIA_COMMANDS,
  ChatCommandKind,
  isSlashMenuOpen,
  resolveRunKind,
  slashQuery,
  type ChatCommand,
} from "@/lib/studio/chat-commands";

describe("slash menu helpers", () => {
  it("opens for / and /query, closes after space", () => {
    assert.equal(isSlashMenuOpen("/"), true);
    assert.equal(isSlashMenuOpen("/image"), true);
    assert.equal(isSlashMenuOpen("/image hello"), false);
    assert.equal(isSlashMenuOpen("hello"), false);
  });

  it("extracts query", () => {
    assert.equal(slashQuery("/ImAgE"), "image");
    assert.equal(slashQuery("nope"), "");
  });

  it("clears prompt when slash menu active", () => {
    assert.equal(applyCommandToPrompt("/image"), "");
    assert.equal(applyCommandToPrompt("hello"), "hello");
  });

  it("builtin commands omit display copy", () => {
    assert.equal(BUILTIN_MEDIA_COMMANDS.length, 3);
    for (const cmd of BUILTIN_MEDIA_COMMANDS) {
      assert.ok(cmd.id);
      assert.ok(cmd.slash);
      assert.ok(
        cmd.kind === ChatCommandKind.Image ||
          cmd.kind === ChatCommandKind.Video ||
          cmd.kind === ChatCommandKind.Carousel,
      );
      assert.equal("title" in cmd, false);
    }
  });

  it("resolves run kind", () => {
    const image: ChatCommand = {
      id: "1",
      kind: ChatCommandKind.Image,
      title: "Image",
      slash: "image",
    };
    const personal: ChatCommand = {
      id: "2",
      kind: ChatCommandKind.Personal,
      title: "Mine",
      slash: "mine",
      runKind: "video",
    };
    assert.equal(resolveRunKind(image), "image");
    assert.equal(resolveRunKind(personal), "video");
    assert.equal(resolveRunKind(null), "carousel");
  });
});