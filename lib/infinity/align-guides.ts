export type AlignGuide = {
  axis: "x" | "y";
  /** World coordinate of the guide line. */
  value: number;
};

export type AlignBounds = {
  left: number;
  top: number;
  width: number;
  height: number;
};

const DEFAULT_THRESHOLD = 6;

function edgesOf(b: AlignBounds) {
  const right = b.left + b.width;
  const bottom = b.top + b.height;
  const cx = b.left + b.width / 2;
  const cy = b.top + b.height / 2;
  return {
    left: b.left,
    right,
    top: b.top,
    bottom,
    cx,
    cy,
  };
}

/**
 * Snap a moving AABB to nearby edges/centers of other bounds.
 * Returns adjusted left/top and guide lines to draw.
 */
export function snapBoundsToGuides(
  moving: AlignBounds,
  others: AlignBounds[],
  threshold = DEFAULT_THRESHOLD,
): { left: number; top: number; guides: AlignGuide[] } {
  const m = edgesOf(moving);
  let dx = 0;
  let dy = 0;
  let bestX = threshold + 1;
  let bestY = threshold + 1;
  const guides: AlignGuide[] = [];

  for (const other of others) {
    const o = edgesOf(other);
    const xPairs: Array<[number, number]> = [
      [m.left, o.left],
      [m.left, o.right],
      [m.left, o.cx],
      [m.right, o.left],
      [m.right, o.right],
      [m.right, o.cx],
      [m.cx, o.left],
      [m.cx, o.right],
      [m.cx, o.cx],
    ];
    for (const [from, to] of xPairs) {
      const dist = Math.abs(from - to);
      if (dist <= threshold && dist < bestX) {
        bestX = dist;
        dx = to - from;
      }
    }

    const yPairs: Array<[number, number]> = [
      [m.top, o.top],
      [m.top, o.bottom],
      [m.top, o.cy],
      [m.bottom, o.top],
      [m.bottom, o.bottom],
      [m.bottom, o.cy],
      [m.cy, o.top],
      [m.cy, o.bottom],
      [m.cy, o.cy],
    ];
    for (const [from, to] of yPairs) {
      const dist = Math.abs(from - to);
      if (dist <= threshold && dist < bestY) {
        bestY = dist;
        dy = to - from;
      }
    }
  }

  const left = moving.left + dx;
  const top = moving.top + dy;
  const snapped = edgesOf({ ...moving, left, top });

  for (const other of others) {
    const o = edgesOf(other);
    for (const value of [o.left, o.right, o.cx]) {
      if (
        Math.abs(snapped.left - value) < 0.5 ||
        Math.abs(snapped.right - value) < 0.5 ||
        Math.abs(snapped.cx - value) < 0.5
      ) {
        guides.push({ axis: "x", value });
      }
    }
    for (const value of [o.top, o.bottom, o.cy]) {
      if (
        Math.abs(snapped.top - value) < 0.5 ||
        Math.abs(snapped.bottom - value) < 0.5 ||
        Math.abs(snapped.cy - value) < 0.5
      ) {
        guides.push({ axis: "y", value });
      }
    }
  }

  const unique = new Map<string, AlignGuide>();
  for (const g of guides) {
    unique.set(`${g.axis}:${Math.round(g.value * 100)}`, g);
  }

  return { left, top, guides: [...unique.values()] };
}
