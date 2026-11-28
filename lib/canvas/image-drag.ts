/** Picture currently being dragged from the library onto the canvas. */
let source: string | null = null;

export function beginImageDrag(src: string): void {
  source = src;
}

export function endImageDrag(): void {
  source = null;
}

export function imageDragSource(): string | null {
  return source;
}
