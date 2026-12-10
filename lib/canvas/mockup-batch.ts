import type { CanvasManager } from "@/lib/canvas/manager";
import type { SlidesController } from "@/lib/canvas/slides";
import type { FrameKind } from "@/lib/canvas/frames";
import {
  FRAME_LAYOUT_PRESETS,
  type FrameLayoutPreset,
} from "@/lib/canvas/frame-layouts";
import { useCanvasStore } from "@/store/useCanvasStore";

/** Ensures there are at least `count` slides; returns their ids in order. */
async function ensureSlideCount(
  slides: SlidesController,
  count: number,
): Promise<number[]> {
  slides.saveCurrent();
  let state = useCanvasStore.getState();
  while (state.slides.length < count) {
    await slides.add();
    state = useCanvasStore.getState();
  }
  return state.slides.slice(0, count).map((slide) => slide.id);
}

function layoutById(id?: string): FrameLayoutPreset | null {
  if (!id) return null;
  return FRAME_LAYOUT_PRESETS.find((item) => item.id === id) ?? null;
}

async function placeCoverSlide(
  manager: CanvasManager,
  title: string,
): Promise<void> {
  const { width, height } = useCanvasStore.getState().canvasDimensions;
  const heading = manager.objects.addHeading(
    title || "Title",
    width / 2,
    height * 0.42,
  );
  heading.set({
    originX: "center",
    originY: "center",
    textAlign: "center",
    width: Math.round(width * 0.82),
  });
  manager.canvas.requestRenderAll();
}

/**
 * Builds one device + title per line (or image). Ideal for “top 5 frameworks”.
 * Optional cover slide (text only) comes first when `hasCover` is set.
 * Pass screens to fill immediately; otherwise place empty devices and fill later.
 */
export async function buildRankedMockupSlides(input: {
  manager: CanvasManager;
  slides: SlidesController;
  kind: FrameKind;
  titles: string[];
  screens?: string[];
  layoutId?: string;
  hasCover?: boolean;
}): Promise<void> {
  const { manager, slides, kind } = input;
  const hasCover = input.hasCover === true && Boolean(input.titles[0]?.trim());
  const deviceTitles = hasCover ? input.titles.slice(1) : input.titles;
  const screens = input.screens ?? [];
  const deviceCount = Math.max(deviceTitles.length, screens.length);
  const total = (hasCover ? 1 : 0) + deviceCount;
  if (total === 0) return;

  const layout = layoutById(input.layoutId);
  const ids = await ensureSlideCount(slides, total);
  let cursor = 0;

  if (hasCover) {
    const id = ids[cursor++];
    if (id != null) {
      await slides.switchTo(id);
      await manager.runBatched(async () => {
        for (const obj of [...manager.canvas.getObjects()]) {
          manager.canvas.remove(obj);
        }
        await placeCoverSlide(manager, input.titles[0]!.trim());
      });
    }
  }

  for (let i = 0; i < deviceCount; i++) {
    const id = ids[cursor++];
    if (id == null) continue;
    await slides.switchTo(id);
    await manager.runBatched(async () => {
      for (const obj of [...manager.canvas.getObjects()]) {
        manager.canvas.remove(obj);
      }
      const title = deviceTitles[i]?.trim() || `${i + 1}`;
      const { frame, label } = await manager.objects.placeTitledDevice(
        kind,
        title,
        screens[i],
      );
      if (layout) {
        const { width, height } = useCanvasStore.getState().canvasDimensions;
        const nativeW = Math.max(1, frame.width || 1);
        const nativeH = Math.max(1, frame.height || 1);
        const target = Math.min(width, height) * 0.68;
        const base = target / Math.max(nativeW, nativeH);
        frame.set({
          left: width * layout.x,
          top: height * layout.y,
          originX: "center",
          originY: "center",
          scaleX: base * layout.scale,
          scaleY: base * layout.scale,
          angle: layout.angle,
        });
        frame.setCoords();
        // Keep title readable above the device when it sits mid/low.
        const titleY = layout.y < 0.4 ? height * 0.78 : height * 0.14;
        label.set({
          left: width / 2,
          top: titleY,
          originX: "center",
          originY: "center",
        });
        label.setCoords();
      }
    });
  }
  useCanvasStore.getState().setDirty(true);
}

/** Places a row of devices on the current slide, optionally filling screens. */
export async function buildDeviceRow(input: {
  manager: CanvasManager;
  kind: FrameKind;
  count: number;
  screens?: string[];
}): Promise<void> {
  const { manager, kind, count, screens } = input;
  await manager.runBatched(async () => {
    const frames = await manager.objects.placeDeviceRow(kind, count, { replace: true });
    if (!screens?.length) return;
    const n = Math.min(frames.length, screens.length);
    for (let i = 0; i < n; i++) {
      const frame = frames[i];
      const source = screens[i];
      if (frame && source) await manager.objects.fillDeviceFrame(frame, source);
    }
  });
  useCanvasStore.getState().setDirty(true);
}

/**
 * Fills existing frames left→right on the current slide.
 * Extra images create one device slide each after the current set.
 */
export async function fillMockupsFromImages(input: {
  manager: CanvasManager;
  slides: SlidesController;
  kind: FrameKind;
  screens: string[];
  mode: "this-slide" | "per-slide";
}): Promise<void> {
  const { manager, slides, kind, screens, mode } = input;
  if (screens.length === 0) return;

  if (mode === "this-slide") {
    await manager.runBatched(async () => {
      let frames = manager.objects.listFrames();
      if (frames.length === 0) {
        frames = await manager.objects.placeDeviceRow(kind, Math.min(screens.length, 5), {
          replace: true,
        });
      }
      const n = Math.min(frames.length, screens.length);
      for (let i = 0; i < n; i++) {
        const frame = frames[i];
        const source = screens[i];
        if (frame && source) await manager.objects.fillDeviceFrame(frame, source);
      }
    });
    useCanvasStore.getState().setDirty(true);
    return;
  }

  const ids = await ensureSlideCount(slides, screens.length);
  for (let i = 0; i < screens.length; i++) {
    const id = ids[i];
    const source = screens[i];
    if (id == null || !source) continue;
    await slides.switchTo(id);
    await manager.runBatched(async () => {
      const frames = manager.objects.listFrames();
      if (frames[0]) {
        await manager.objects.fillDeviceFrame(frames[0], source);
      } else {
        await manager.objects.placeTitledDevice(kind, `${i + 1}`, source);
      }
    });
  }
  useCanvasStore.getState().setDirty(true);
}
