export class HistoryStack<T> {
  private states: T[] = [];
  private index = -1;

  constructor(private readonly limit = 50) {}

  reset(initial: T): void {
    this.states = [initial];
    this.index = 0;
  }

  push(state: T): void {
    this.states = this.states.slice(0, this.index + 1);
    this.states.push(state);
    if (this.states.length > this.limit) {
      this.states.shift();
    }
    this.index = this.states.length - 1;
  }

  undo(): T | null {
    if (!this.canUndo) return null;
    this.index -= 1;
    return this.states[this.index] ?? null;
  }

  redo(): T | null {
    if (!this.canRedo) return null;
    this.index += 1;
    return this.states[this.index] ?? null;
  }

  get canUndo(): boolean {
    return this.index > 0;
  }

  get canRedo(): boolean {
    return this.index >= 0 && this.index < this.states.length - 1;
  }
}
