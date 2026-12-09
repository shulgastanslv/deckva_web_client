import {
  ActiveSelection,
  Control,
  classRegistry,
  controlsUtils,
  FitContentLayout,
  Group,
  LayoutManager,
  type Canvas,
  type FabricObject,
  type StrictLayoutContext,
  type TPointerEvent,
  type Transform,
} from "fabric";

/**
 * Fit-content still refits when members are added, removed, or released.
 * It stays quiet while a member is mid-drag: Fabric's default strategy shifts
 * every child on each `moving` frame and the dragged object jumps.
 */
class QuietGroupLayout extends FitContentLayout {
  override shouldPerformLayout(context: StrictLayoutContext) {
    return context.type !== "object_modifying";
  }
}

Object.assign(QuietGroupLayout, { type: "swibp-quiet-group" });
classRegistry.setClass(QuietGroupLayout);

function quietLayout() {
  return new LayoutManager(new QuietGroupLayout());
}

function strategyType(group: Group) {
  return (group.layoutManager?.strategy?.constructor as { type?: string } | undefined)?.type;
}

type GroupMeta = FabricObject & {
  swibpRole?: string;
  swibpIcon?: boolean;
  swibpGroupEdit?: boolean;
  controls?: Record<string, Control>;
};

/** User-made group (not code block / preset graphic / icon). */
export function isUserGroup(obj: FabricObject | null | undefined): obj is Group {
  if (!obj || obj.type !== "group") return false;
  const node = obj as GroupMeta;
  return !node.swibpRole && !node.swibpIcon;
}

export function isGroupEditing(obj: FabricObject | null | undefined): boolean {
  return Boolean(obj && isUserGroup(obj) && (obj as GroupMeta).swibpGroupEdit);
}

function cssToken(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

/** Soft pill above the group — ChevronsUpDown marks where to drag the whole group. */
function renderGroupDragHandle(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  _style: unknown,
  _fabricObject: FabricObject,
) {
  const w = 28;
  const h = 20;
  const x = left - w / 2;
  const y = top - h / 2;
  const fill = cssToken("--background", "#fff");
  const stroke = cssToken("--muted-foreground", "#71717a");
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  const r = 6;
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();

  // Chevrons up / down (matches ChevronsUpDownIcon)
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const half = 4.2;
  const gap = 2.6;
  ctx.beginPath();
  ctx.moveTo(left - half, top - gap);
  ctx.lineTo(left, top - gap - half);
  ctx.lineTo(left + half, top - gap);
  ctx.moveTo(left - half, top + gap);
  ctx.lineTo(left, top + gap + half);
  ctx.lineTo(left + half, top + gap);
  ctx.stroke();
  ctx.restore();
}

const groupDragControl = new Control({
  x: 0,
  y: -0.5,
  offsetY: -22,
  cursorStyle: "grab",
  actionHandler: controlsUtils.dragHandler,
  mouseDownHandler: (_eventData: TPointerEvent, transform: Transform) => {
    const el = transform.target.canvas?.getElement();
    if (el) el.style.cursor = "grabbing";
    return true;
  },
  mouseUpHandler: (_eventData: TPointerEvent, transform: Transform) => {
    const el = transform.target.canvas?.getElement();
    if (el) el.style.cursor = "";
    return true;
  },
  actionName: "drag",
  render: renderGroupDragHandle,
  sizeX: 40,
  sizeY: 22,
  touchSizeX: 48,
  touchSizeY: 32,
});

function configureGroupDragHandle(group: Group) {
  const node = group as GroupMeta;
  const defaults = controlsUtils.createObjectDefaultControls();
  node.controls = { ...defaults, ...(node.controls ?? {}), groupDrag: groupDragControl };
  group.setControlsVisibility({
    mt: false,
  });
}

/** Lock the group as one piece (default). Members are not click-targets. */
export function exitGroupEdit(group: Group) {
  if (!isUserGroup(group)) return;
  const node = group as GroupMeta;
  node.swibpGroupEdit = false;
  group.interactive = false;
  group.subTargetCheck = false;
  configureGroupDragHandle(group);
}

/** Allow picking / dragging members inside the group (after double-click). */
export function enterGroupEdit(group: Group) {
  if (!isUserGroup(group)) return;
  const node = group as GroupMeta;
  node.swibpGroupEdit = true;
  group.interactive = true;
  group.subTargetCheck = true;
  configureGroupDragHandle(group);
}

export function exitAllGroupEdits(canvas: Canvas) {
  for (const obj of canvas.getObjects()) {
    if (isUserGroup(obj) && (obj as GroupMeta).swibpGroupEdit) {
      exitGroupEdit(obj);
    }
  }
}

/**
 * User groups move as one piece by default.
 * Double-click enters member edit; preset graphics stay locked units.
 */
export function stabilizeGroup(group: Group) {
  const node = group as GroupMeta;
  if (!node.swibpRole && !node.swibpIcon) {
    if (node.swibpGroupEdit) {
      group.interactive = true;
      group.subTargetCheck = true;
    } else {
      group.interactive = false;
      group.subTargetCheck = false;
    }
    group.set({ padding: 0, borderDashArray: undefined });
    configureGroupDragHandle(group);
  }
  const manager = group.layoutManager;
  if (!manager) return;
  const type = strategyType(group);
  if (!type || type === "fit-content") manager.strategy = new QuietGroupLayout();
}

export function stabilizeGroups(objects: FabricObject[]) {
  for (const obj of objects) {
    if (obj.type !== "group") continue;
    const group = obj as Group;
    stabilizeGroup(group);
    stabilizeGroups(group.getObjects());
  }
}

/**
 * Fabric 6: take the selection out of its temporary group (that restores
 * canvas coordinates), remove the objects, then build a real group.
 * Returns false when fewer than two objects are selected.
 */
export function groupSelection(canvas: Canvas): boolean {
  const active = canvas.getActiveObject();
  if (!active || active.type !== "activeselection") return false;

  const members = (active as ActiveSelection).getObjects().filter((obj) => !obj.excludeFromExport);
  if (members.length < 2) return false;

  const restored = (active as ActiveSelection).removeAll().filter((obj) => !obj.excludeFromExport);
  canvas.discardActiveObject();
  for (const obj of restored) canvas.remove(obj);

  const group = new Group(restored, {
    interactive: false,
    subTargetCheck: false,
    layoutManager: quietLayout(),
    // Figma-like: solid frame, no selection inset around members.
    padding: 0,
    borderDashArray: undefined,
    strokeWidth: 0,
  });
  configureGroupDragHandle(group);
  canvas.add(group);
  canvas.setActiveObject(group);
  return true;
}

/** Break the selected group back into its objects and select them. */
export function ungroupSelection(canvas: Canvas): boolean {
  const active = canvas.getActiveObject();
  if (!active || active.type !== "group") return false;

  const group = active as Group;
  if (group.getObjects().length === 0) return false;

  const restored = group.removeAll();
  canvas.remove(group);
  for (const obj of restored) canvas.add(obj);

  if (restored.length >= 2) {
    canvas.setActiveObject(new ActiveSelection(restored, { canvas }));
  } else if (restored[0]) {
    canvas.setActiveObject(restored[0]);
  }
  return true;
}

export function canUngroup(obj: FabricObject | null | undefined): boolean {
  return obj?.type === "group";
}
