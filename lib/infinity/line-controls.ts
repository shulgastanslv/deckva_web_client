import {
  Control,
  Line,
  Point,
  util,
  type FabricObject,
  type TPointerEvent,
  type Transform,
} from "fabric";

/** Miro-like selection blue for line / arrow handles and stroke. */
export const LINE_SELECT_COLOR = "#2d7ff9";

type LineEndpoint = "start" | "end";

type LineMeta = Line & {
  infinityKind?: string;
  __lineChromeApplied?: boolean;
};

function lineMatrix(line: Line) {
  return util.multiplyTransformMatrices(
    line.getViewportTransform(),
    line.calcTransformMatrix(),
  );
}

function absoluteEndpoints(line: Line) {
  const pts = line.calcLinePoints();
  const matrix = line.calcTransformMatrix();
  return {
    start: new Point(pts.x1, pts.y1).transform(matrix),
    end: new Point(pts.x2, pts.y2).transform(matrix),
  };
}

function setAbsolutePoints(
  line: Line,
  start: Point,
  end: Point,
) {
  line.set({
    x1: start.x,
    y1: start.y,
    x2: end.x,
    y2: end.y,
    scaleX: 1,
    scaleY: 1,
    skewX: 0,
    skewY: 0,
    angle: 0,
    flipX: false,
    flipY: false,
  });
  line.setCoords();
}

function endpointPositionHandler(which: LineEndpoint) {
  return (_dim: Point, _finalMatrix: unknown, fabricObject: FabricObject) => {
    const line = fabricObject as Line;
    const pts = line.calcLinePoints();
    const local =
      which === "start"
        ? new Point(pts.x1, pts.y1)
        : new Point(pts.x2, pts.y2);
    return local.transform(lineMatrix(line));
  };
}

function midPositionHandler(
  _dim: Point,
  _finalMatrix: unknown,
  fabricObject: FabricObject,
) {
  const line = fabricObject as Line;
  const pts = line.calcLinePoints();
  return new Point((pts.x1 + pts.x2) / 2, (pts.y1 + pts.y2) / 2).transform(
    lineMatrix(line),
  );
}

function endpointActionHandler(which: LineEndpoint) {
  return (
    _eventData: TPointerEvent,
    transform: Transform,
    x: number,
    y: number,
  ) => {
    const line = transform.target as Line;
    const { start, end } = absoluteEndpoints(line);
    const next = new Point(x, y);
    if (which === "start") setAbsolutePoints(line, next, end);
    else setAbsolutePoints(line, start, next);
    return true;
  };
}

function midActionHandler(
  _eventData: TPointerEvent,
  transform: Transform,
  x: number,
  y: number,
) {
  const line = transform.target as Line;
  const { start, end } = absoluteEndpoints(line);
  const mid = new Point((start.x + end.x) / 2, (start.y + end.y) / 2);
  const dx = x - mid.x;
  const dy = y - mid.y;
  setAbsolutePoints(
    line,
    new Point(start.x + dx, start.y + dy),
    new Point(end.x + dx, end.y + dy),
  );
  return true;
}

function createPointControl(
  positionHandler: Control["positionHandler"],
  actionHandler: Control["actionHandler"],
  actionName: string,
) {
  return new Control({
    cursorStyle: "crosshair",
    actionName,
    positionHandler,
    actionHandler,
    render(ctx, left, top, _styleOverride, fabricObject) {
      const size = fabricObject.cornerSize ?? 10;
      ctx.save();
      ctx.fillStyle = fabricObject.cornerColor || "#ffffff";
      ctx.strokeStyle =
        fabricObject.cornerStrokeColor || LINE_SELECT_COLOR;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(left, top, size / 2, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    },
  });
}

export function createLinePointControls(): Record<string, Control> {
  return {
    start: createPointControl(
      endpointPositionHandler("start"),
      endpointActionHandler("start"),
      "modifyLine",
    ),
    mid: createPointControl(
      midPositionHandler,
      midActionHandler,
      "modifyLine",
    ),
    end: createPointControl(
      endpointPositionHandler("end"),
      endpointActionHandler("end"),
      "modifyLine",
    ),
  };
}

function renderArrowHead(ctx: CanvasRenderingContext2D, line: Line) {
  const pts = line.calcLinePoints();
  const angle = Math.atan2(pts.y2 - pts.y1, pts.x2 - pts.x1);
  const head = Math.max(10, (line.strokeWidth || 2) * 4);
  ctx.save();
  ctx.translate(pts.x2, pts.y2);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-head, head * 0.4);
  ctx.lineTo(-head, -head * 0.4);
  ctx.closePath();
  ctx.fillStyle =
    typeof line.stroke === "string" && line.stroke
      ? line.stroke
      : "#171717";
  ctx.fill();
  ctx.restore();
}

export function isLineLike(obj: FabricObject | null | undefined): obj is Line {
  if (!obj) return false;
  return obj instanceof Line || obj.type === "line";
}

export function applyLineControls(line: Line, kind: "line" | "arrow" = "line") {
  const meta = line as LineMeta;
  if (meta.__lineChromeApplied) {
    line.controls = createLinePointControls();
    return line;
  }

  const baseStroke =
    typeof line.stroke === "string" && line.stroke
      ? line.stroke
      : "#171717";

  line.set({
    stroke: baseStroke,
    strokeWidth: line.strokeWidth || 2,
    strokeUniform: true,
    hasBorders: false,
    padding: 0,
    cornerStyle: "circle",
    cornerColor: "#ffffff",
    cornerStrokeColor: LINE_SELECT_COLOR,
    cornerSize: 10,
    transparentCorners: false,
    objectCaching: false,
    perPixelTargetFind: true,
  });

  if (kind === "arrow") {
    meta.infinityKind = "arrow";
  }

  const protoRender = Line.prototype._render;
  line._render = function renderLineChrome(this: Line, ctx) {
    const selected = this.canvas?.getActiveObject() === this;
    const prevStroke = this.stroke;
    if (selected) this.stroke = LINE_SELECT_COLOR;
    protoRender.call(this, ctx);
    if ((this as LineMeta).infinityKind === "arrow") {
      renderArrowHead(ctx, this);
    }
    if (selected) this.stroke = prevStroke;
  };

  line.controls = createLinePointControls();
  meta.__lineChromeApplied = true;
  return line;
}

export function hydrateLineControls(objects: FabricObject[]) {
  for (const obj of objects) {
    if (!isLineLike(obj)) continue;
    const kind =
      (obj as LineMeta).infinityKind === "arrow" ? "arrow" : "line";
    applyLineControls(obj, kind);
  }
}
