import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { AGENT_FORMATS } from "@/lib/ai/formats";
import {
  applyCommandToPrompt,
  commandMatchesQuery,
  isSlashMenuOpen,
  localizeBuiltinCommands,
  resolveAgentFormat,
  slashQuery,
} from "@/lib/studio/chat-commands";
import { generationPrefsSchema, studioGenerateIntentSchema } from "@/schemas/storage";

describe("generation formats", () => {
  const commands = localizeBuiltinCommands((key) => key);

  it("provides one slash command per explicit format and keeps auto implicit", () => {
    const formats = AGENT_FORMATS.filter((format) => format !== "auto");
    assert.equal(commands.length, 7);
    assert.deepEqual(commands.map((command) => command.slash).sort(), formats.sort());
    for (const command of commands) {
      assert.equal(resolveAgentFormat(command), command.slash);
      assert.equal(command.id, `cmd-${command.kind}`);
    }
    assert.equal(resolveAgentFormat(null), "auto");
  });

  it("filters slash commands without replacing a typed brief", () => {
    const query = slashQuery("/PRES");
    assert.deepEqual(
      commands.filter((cmd) => commandMatchesQuery(cmd, query)).map((cmd) => cmd.kind),
      ["presentation"],
    );
    assert.equal(isSlashMenuOpen("/re"), true);
    assert.equal(isSlashMenuOpen("/reel topic"), false);
    assert.equal(applyCommandToPrompt("/reel"), "");
    assert.equal(applyCommandToPrompt("My launch"), "My launch");
  });

  it("discards obsolete preferences and rejects non-format slash commands", () => {
    const prefs = generationPrefsSchema.parse({
      defaultSkillId: "old",
      styleName: "s_faq",
      brandHandle: "deckva",
    });
    assert.equal("defaultSkillId" in prefs, false);
    assert.equal("styleName" in prefs, false);
    assert.equal(prefs.brandHandle, "deckva");
    const base = { type: "generate", canvasId: "draft", topic: "Launch" };
    for (const builtinSlash of ["skill-creator", "s_faq", "personal", "auto"]) {
      assert.equal(studioGenerateIntentSchema.safeParse({ ...base, builtinSlash }).success, false);
    }
    for (const { slash } of commands) {
      assert.equal(studioGenerateIntentSchema.safeParse({ ...base, builtinSlash: slash }).success, true);
    }
  });
});
