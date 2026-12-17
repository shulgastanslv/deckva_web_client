export type HistoryListItem = {
  index: number;
  at: number;
  isCurrent: boolean;
};

type HistoryEntry<T> = {
  state: T;
  at: number;
};

export class HistoryStack<T> {
  private entries: HistoryEntry<T>[] = [];
  private index = -1;

  constructor(private readonly limit = 50) {}

  reset(initial: T, at = Date.now()): void {
    this.entries = [{ state: initial, at }];
    this.index = 0;
  }

  push(state: T, at = Date.now()): void {
    this.entries = this.entries.slice(0, this.index + 1);
    this.entries.push({ state, at });
    if (this.entries.length > this.limit) {
      this.entries.shift();
    }
    this.index = this.entries.length - 1;
  }

  undo(): T | null {
    if (!this.canUndo) return null;
    this.index -= 1;
    return this.entries[this.index]?.state ?? null;
  }

  redo(): T | null {
    if (!this.canRedo) return null;
    this.index += 1;
    return this.entries[this.index]?.state ?? null;
  }

  /** Jump to an absolute history index (supports both undo and redo). */
  jumpTo(index: number): T | null {
    if (index < 0 || index >= this.entries.length) return null;
    this.index = index;
    return this.entries[this.index]?.state ?? null;
  }

  list(): HistoryListItem[] {
    return this.entries.map((entry, index) => ({
      index,
      at: entry.at,
      isCurrent: index === this.index,
    }));
  }

  get size(): number {
    return this.entries.length;
  }

  get currentIndex(): number {
    return this.index;
  }

  get canUndo(): boolean {
    return this.index > 0;
  }

  get canRedo(): boolean {
    return this.index >= 0 && this.index < this.entries.length - 1;
  }
}
