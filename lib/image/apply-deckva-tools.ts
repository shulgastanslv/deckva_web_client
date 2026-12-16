/** Infinity MVP: deckva-tools image ops against Fabric manager are deferred. */

export type DeckvaToolKind =
  | "remove-bg"
  | "upscale"
  | "magic-layer"
  | string;

export async function applyDeckvaToolToSelection(_input: {
  kind: DeckvaToolKind;
  manager?: unknown;
  [key: string]: unknown;
}): Promise<{ ok: false; error: string }> {
  return {
    ok: false,
    error: "Image tools are unavailable on the infinity canvas yet",
  };
}
