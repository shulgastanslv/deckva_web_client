"use client";

import { VoiceInput } from "@/components/voice-input";
import type { useDictate } from "@/hooks/use-dictate";

export function PromptVoiceExpanded({
  dictate,
  busy,
  blockedHint,
  missedHint,
}: {
  dictate: ReturnType<typeof useDictate>;
  busy: boolean;
  blockedHint: string;
  missedHint: string;
}) {
  return (
    <div className="flex w-full min-w-0 items-center gap-1">
      <VoiceInput
        align="end"
        className="min-w-0 flex-1"
        status={dictate.status}
        level={dictate.level}
        startedAt={dictate.startedAt}
        transcript={dictate.transcript}
        onStart={busy ? undefined : dictate.start}
        onStop={dictate.stop}
        onCancel={dictate.cancel}
        errorText={
          dictate.status === "blocked" ? blockedHint : missedHint
        }
      />
    </div>
  );
}
