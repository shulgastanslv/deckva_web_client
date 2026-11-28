import { fitCanvasJSON, type FrameSize } from "./fit-frame";
import type { CanvasState } from "./types";

export type DeckSlideSnap = {
  id: number;
  canvasJSON: CanvasState;
  thumbnail: string | null;
};

/** One undo step: every slide plus which one was open. */
export type DeckSnapshot = {
  slides: DeckSlideSnap[];
  currentSlideId: number;
};

const tokens = new WeakMap<object, number>();
let tokenSeq = 1;

function tokenOf(json: object): number {
  let id = tokens.get(json);
  if (id == null) {
    id = tokenSeq++;
    tokens.set(json, id);
  }
  return id;
}

/** Identity of slide documents. Ignores which slide is open and thumbnail swaps. */
export function deckContentKey(snap: DeckSnapshot): string {
  return snap.slides.map((slide) => `${slide.id}:${tokenOf(slide.canvasJSON)}`).join("|");
}

/**
 * Undo stack for the whole carousel.
 * Canvas edits and slide add / delete / reorder share one timeline, so Cmd+Z
 * can jump back to the slide that changed.
 */
export class DeckHistory {
  private states: DeckSnapshot[] = [];
  private index = -1;
  private silenced = 0;
  private deferred = false;
  private scheduled = false;
  private lastKey = "";
  private readonly limit = 80;

  capture: () => DeckSnapshot = () => ({ slides: [], currentSlideId: 0 });
  apply: (snap: DeckSnapshot) => Promise<void> = async () => {};
  isBusy: () => boolean = () => false;
  isSuspended: () => boolean = () => false;

  get canUndo(): boolean {
    return this.index > 0;
  }

  get canRedo(): boolean {
    return this.index >= 0 && this.index < this.states.length - 1;
  }

  reset(snap: DeckSnapshot): void {
    this.states = [snap];
    this.index = 0;
    this.lastKey = deckContentKey(snap);
    this.deferred = false;
  }

  /** Suppress recordings (undo apply, or a multi-slide gesture that should be one step). */
  hold(): () => void {
    this.silenced += 1;
    return () => {
      this.silenced = Math.max(0, this.silenced - 1);
    };
  }

  /**
   * Record the store after the current turn.
   * Waits out an in-flight slide load so the snapshot includes the slide that opened.
   */
  schedule(): void {
    if (this.silenced > 0 || this.isSuspended()) {
      this.deferred = true;
      return;
    }
    if (this.isBusy()) {
      this.deferred = true;
      return;
    }
    if (this.scheduled) return;
    this.scheduled = true;
    queueMicrotask(() => {
      this.scheduled = false;
      this.flush();
    });
  }

  /** Slide queue drained. */
  settle(): void {
    if (this.silenced > 0) return;
    if (!this.deferred) return;
    this.schedule();
  }

  /** Keep past steps aligned when the frame size changes, without a new undo entry. */
  rewriteFrames(from: FrameSize, to: FrameSize): void {
    this.states = this.states.map((snap) => ({
      currentSlideId: snap.currentSlideId,
      slides: snap.slides.map((slide) => ({
        ...slide,
        canvasJSON: fitCanvasJSON(slide.canvasJSON, from, to),
      })),
    }));
  }

  /** Replace the current step with the live deck (used after a frame fit). */
  adoptLive(): void {
    const snap = this.capture();
    const key = deckContentKey(snap);
    if (this.index < 0) {
      this.reset(snap);
      return;
    }
    this.states[this.index] = snap;
    this.lastKey = key;
    this.deferred = false;
  }

  async undo(): Promise<void> {
    if (!this.canUndo) return;
    this.index -= 1;
    await this.restore(this.states[this.index]!);
  }

  async redo(): Promise<void> {
    if (!this.canRedo) return;
    this.index += 1;
    await this.restore(this.states[this.index]!);
  }

  private flush(): void {
    this.deferred = false;
    if (this.silenced > 0 || this.isSuspended()) return;
    if (this.isBusy()) {
      this.deferred = true;
      return;
    }
    const snap = this.capture();
    const key = deckContentKey(snap);
    if (key === this.lastKey) return;
    this.states = this.states.slice(0, this.index + 1);
    this.states.push(snap);
    if (this.states.length > this.limit) this.states.shift();
    this.index = this.states.length - 1;
    this.lastKey = key;
  }

  private async restore(snap: DeckSnapshot): Promise<void> {
    const release = this.hold();
    try {
      await this.apply(snap);
      this.lastKey = deckContentKey(this.capture());
    } finally {
      this.deferred = false;
      release();
    }
  }
}
