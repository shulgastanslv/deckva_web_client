"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  cropFrameFromView,
  defaultCropFrame,
  planCollageGrid,
  slicesFromCropFrame,
  type SeamlessCropFrame,
  type SeamlessLayout,
} from "@/lib/canvas/seamless-split";
import { cn } from "@/lib/utils";

type Props = {
  src: string;
  count: number;
  axis: "horizontal" | "vertical";
  layout: SeamlessLayout;
  slideSize: { width: number; height: number };
  zoom: number;
  onFrameChange: (frame: SeamlessCropFrame) => void;
  className?: string;
};

type Natural = { w: number; h: number };

export function SeamlessCropPreview({
  src,
  count,
  axis,
  layout,
  slideSize,
  zoom,
  onFrameChange,
  className,
}: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const onFrameChangeRef = useRef(onFrameChange);
  onFrameChangeRef.current = onFrameChange;

  const [natural, setNatural] = useState<Natural | null>(null);
  const [base, setBase] = useState<SeamlessCropFrame | null>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [stageBox, setStageBox] = useState({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
  });

  const drag = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originPanX: number;
    originPanY: number;
  } | null>(null);

  // New photo → wait for onLoad again.
  useEffect(() => {
    setNatural(null);
    setBase(null);
    setPan({ x: 0, y: 0 });
  }, [src]);

  const publishFrame = useCallback(
    (nextBase: SeamlessCropFrame, nextZoom: number, nextPan: { x: number; y: number }, size: Natural) => {
      const next = cropFrameFromView(
        nextBase,
        nextZoom,
        nextPan.x,
        nextPan.y,
        size.w,
        size.h,
      );
      onFrameChangeRef.current(next);
      return next;
    },
    [],
  );

  const onImgLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h) return;
    const size = { w, h };
    setNatural(size);
    const nextBase = defaultCropFrame(w, h, count, slideSize, axis, layout);
    setBase(nextBase);
    setPan({ x: 0, y: 0 });
    publishFrame(nextBase, 1, { x: 0, y: 0 }, size);
  };

  // Layout / slide count / ratio changed with the same photo.
  useEffect(() => {
    if (!natural) return;
    const nextBase = defaultCropFrame(
      natural.w,
      natural.h,
      count,
      slideSize,
      axis,
      layout,
    );
    setBase(nextBase);
    setPan({ x: 0, y: 0 });
    publishFrame(nextBase, zoom, { x: 0, y: 0 }, natural);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- zoom reset is owned by the parent dialog
  }, [natural, count, axis, layout, slideSize.width, slideSize.height, publishFrame]);

  useEffect(() => {
    if (!natural || !base) return;
    publishFrame(base, zoom, pan, natural);
  }, [natural, base, zoom, pan, publishFrame]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || !natural) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      const scale = Math.min(rect.width / natural.w, rect.height / natural.h);
      const width = natural.w * scale;
      const height = natural.h * scale;
      setStageBox({
        left: (rect.width - width) / 2,
        top: (rect.height - height) / 2,
        width,
        height,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [natural]);

  const frame = useMemo(() => {
    if (!natural || !base) return null;
    return cropFrameFromView(base, zoom, pan.x, pan.y, natural.w, natural.h);
  }, [natural, base, zoom, pan.x, pan.y]);

  const slices = useMemo(() => {
    if (!frame) return [];
    return slicesFromCropFrame(frame, count, axis, layout, slideSize);
  }, [frame, count, axis, layout, slideSize]);

  const grid =
    layout === "collage" ? planCollageGrid(count) : { cols: count, rows: 1 };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!base || !natural || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originPanX: pan.x,
      originPanY: pan.y,
    };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current || drag.current.pointerId !== event.pointerId) return;
    if (!natural || !stageBox.width) return;
    const scale = stageBox.width / natural.w;
    if (scale <= 0) return;
    const dx = (event.clientX - drag.current.startX) / scale;
    const dy = (event.clientY - drag.current.startY) / scale;
    setPan({
      x: drag.current.originPanX + dx,
      y: drag.current.originPanY + dy,
    });
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointerId === event.pointerId) drag.current = null;
  };

  return (
    <div className={cn("space-y-1.5", className)}>
      <div
        ref={stageRef}
        className="relative aspect-[4/3] w-full cursor-grab touch-none overflow-hidden rounded-md bg-muted/40 active:cursor-grabbing select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          draggable={false}
          onLoad={onImgLoad}
          className="pointer-events-none h-full w-full object-contain"
        />
        {natural && frame && stageBox.width > 0 ? (
          <CropOverlay
            stageBox={stageBox}
            natural={natural}
            frame={frame}
            slices={slices}
            layout={layout}
            axis={axis}
            grid={grid}
          />
        ) : null}
      </div>
      <p className="text-[11px] leading-snug text-muted-foreground">
        Drag to place the blocks. Use Zoom to crop tighter.
      </p>
    </div>
  );
}

function CropOverlay({
  stageBox,
  natural,
  frame,
  slices,
  layout,
  axis,
  grid,
}: {
  stageBox: { left: number; top: number; width: number; height: number };
  natural: Natural;
  frame: SeamlessCropFrame;
  slices: ReturnType<typeof slicesFromCropFrame>;
  layout: SeamlessLayout;
  axis: "horizontal" | "vertical";
  grid: { cols: number; rows: number };
}) {
  const scaleX = stageBox.width / natural.w;
  const scaleY = stageBox.height / natural.h;

  return (
    <div className="pointer-events-none absolute inset-0">
      <div
        className="absolute bg-background/55"
        style={{
          left: stageBox.left,
          top: stageBox.top,
          width: stageBox.width,
          height: Math.max(0, frame.y * scaleY),
        }}
      />
      <div
        className="absolute bg-background/55"
        style={{
          left: stageBox.left,
          top: stageBox.top + (frame.y + frame.height) * scaleY,
          width: stageBox.width,
          height: Math.max(
            0,
            stageBox.height - (frame.y + frame.height) * scaleY,
          ),
        }}
      />
      <div
        className="absolute bg-background/55"
        style={{
          left: stageBox.left,
          top: stageBox.top + frame.y * scaleY,
          width: Math.max(0, frame.x * scaleX),
          height: frame.height * scaleY,
        }}
      />
      <div
        className="absolute bg-background/55"
        style={{
          left: stageBox.left + (frame.x + frame.width) * scaleX,
          top: stageBox.top + frame.y * scaleY,
          width: Math.max(
            0,
            stageBox.width - (frame.x + frame.width) * scaleX,
          ),
          height: frame.height * scaleY,
        }}
      />

      <div
        className="absolute border border-primary/80"
        style={{
          left: stageBox.left + frame.x * scaleX,
          top: stageBox.top + frame.y * scaleY,
          width: frame.width * scaleX,
          height: frame.height * scaleY,
        }}
      >
        {layout === "collage"
          ? Array.from({ length: Math.min(slices.length, grid.cols * grid.rows) }, (_, i) => {
              const col = i % grid.cols;
              const row = Math.floor(i / grid.cols);
              return (
                <div
                  key={i}
                  className="absolute flex items-center justify-center border border-dashed border-primary/50"
                  style={{
                    left: `${(col / grid.cols) * 100}%`,
                    top: `${(row / grid.rows) * 100}%`,
                    width: `${100 / grid.cols}%`,
                    height: `${100 / grid.rows}%`,
                  }}
                >
                  <span className="rounded-md bg-primary/80 px-1.5 py-0.5 text-[10px] tabular-nums text-primary-foreground">
                    {i + 1}
                  </span>
                </div>
              );
            })
          : slices.map((_, i) => (
              <div
                key={i}
                className="absolute flex items-center justify-center border border-dashed border-primary/50"
                style={
                  axis === "horizontal"
                    ? {
                        left: `${(i / slices.length) * 100}%`,
                        top: 0,
                        width: `${100 / slices.length}%`,
                        height: "100%",
                      }
                    : {
                        left: 0,
                        top: `${(i / slices.length) * 100}%`,
                        width: "100%",
                        height: `${100 / slices.length}%`,
                      }
                }
              >
                <span className="rounded-md bg-primary/80 px-1.5 py-0.5 text-[10px] tabular-nums text-primary-foreground">
                  {i + 1}
                </span>
              </div>
            ))}
      </div>
    </div>
  );
}
