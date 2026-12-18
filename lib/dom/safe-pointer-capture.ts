/**
 * Safari / some WebViews race: `hasPointerCapture` can be true, then
 * `releasePointerCapture` still throws `Invalid pointer id` (Radix Select,
 * ScrollArea, Slider, etc.). Swallow only that NotFoundError.
 */
let installed = false;

export function installSafePointerCapture() {
  if (installed || typeof Element === "undefined") return;
  installed = true;

  const proto = Element.prototype;
  const originalRelease = proto.releasePointerCapture;
  const originalSet = proto.setPointerCapture;

  if (typeof originalRelease === "function") {
    proto.releasePointerCapture = function releasePointerCapture(
      this: Element,
      pointerId: number,
    ) {
      try {
        if (
          typeof this.hasPointerCapture === "function" &&
          !this.hasPointerCapture(pointerId)
        ) {
          return;
        }
        originalRelease.call(this, pointerId);
      } catch (error) {
        if (!isInvalidPointerId(error)) throw error;
      }
    };
  }

  if (typeof originalSet === "function") {
    proto.setPointerCapture = function setPointerCapture(
      this: Element,
      pointerId: number,
    ) {
      try {
        originalSet.call(this, pointerId);
      } catch (error) {
        if (!isInvalidPointerId(error)) throw error;
      }
    };
  }
}

function isInvalidPointerId(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    (error.name === "NotFoundError" ||
      /invalid pointer id/i.test(error.message))
  );
}
