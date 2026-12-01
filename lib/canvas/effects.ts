import {
  Canvas,
  Rect,
  Image,
  filters,
  Pattern,
  Gradient,
  type FabricObject,
} from "fabric";

export type ImageAdjustments = {
  blur: number; // 0–40 px
  brightness: number; // -1..1
  contrast: number; // -1..1
  saturation: number; // -1..1
  hue: number; // -1..1
};

export type SlideBgEffects = {
  vignette: number; // 0–1
  grain: number; // 0–1
  blur: number; // 0–40
};

type EffectKind = "vignette" | "grain" | "blur";

type EffectRect = Rect & {
  swibpEffect?: EffectKind;
  swibpEffectAmount?: number;
  isEffectLayer?: boolean;
};

type BgImage = Image & { swibpBgBlur?: number };

const IMAGE_FILTER_CTORS = [
  filters.Blur,
  filters.Brightness,
  filters.Contrast,
  filters.Saturation,
  filters.HueRotation,
  filters.Grayscale,
] as const;

export function isEffectLayer(obj: FabricObject | null | undefined): boolean {
  if (!obj) return false;
  const node = obj as EffectRect;
  return Boolean(node.isEffectLayer || node.swibpEffect);
}

export class EffectsManager {
  private canvas: Canvas;
  private vignetteRect: EffectRect | null = null;
  private grainRect: EffectRect | null = null;
  private blurMeta: EffectRect | null = null;
  private static grainPattern: Pattern | null = null;
  private warmthRect: Rect | null = null;
  private bgBlur = 0;

  constructor(canvas: Canvas) {
    this.canvas = canvas;
    void this.generateGrainPattern();
  }

  /** Logical (unzoomed) canvas size — objects live in this space. */
  private getLogicalSize() {
    const zoom = this.canvas.getZoom() || 1;
    return {
      width: (this.canvas.getWidth() || 1080) / zoom,
      height: (this.canvas.getHeight() || 1080) / zoom,
    };
  }

  private markEffect(obj: EffectRect, kind: EffectKind, amount: number) {
    obj.isEffectLayer = true;
    obj.swibpEffect = kind;
    obj.swibpEffectAmount = amount;
  }

  private async generateGrainPattern() {
    if (EffectsManager.grainPattern) return;

    const patternCanvas = document.createElement("canvas");
    patternCanvas.width = 128;
    patternCanvas.height = 128;
    const ctx = patternCanvas.getContext("2d")!;
    const imageData = ctx.createImageData(128, 128);

    for (let i = 0; i < imageData.data.length; i += 4) {
      const value = Math.random() * 255;
      imageData.data[i] = value;
      imageData.data[i + 1] = value;
      imageData.data[i + 2] = value;
      imageData.data[i + 3] = 255;
    }
    ctx.putImageData(imageData, 0, 0);

    // Live canvas tile; sanitizeCanvasJSON strips Pattern fills on save so
    // this never lands in project JSON as a fragile data URL.
    EffectsManager.grainPattern = new Pattern({
      source: patternCanvas,
      repeat: "repeat",
    });
  }

  private ensureOverlay(
    current: EffectRect | null,
    kind: EffectKind,
    opts: {
      amount: number;
      opacity: number;
      fill: Rect["fill"];
      globalCompositeOperation?: GlobalCompositeOperation;
    },
  ): EffectRect {
    const { width, height } = this.getLogicalSize();

    if (!current || !this.canvas.getObjects().includes(current)) {
      const rect = new Rect({
        left: 0,
        top: 0,
        width,
        height,
        selectable: false,
        evented: false,
        hoverCursor: "default",
        opacity: opts.opacity,
        fill: opts.fill,
        globalCompositeOperation: opts.globalCompositeOperation,
      }) as EffectRect;
      this.markEffect(rect, kind, opts.amount);
      this.canvas.add(rect);
      this.canvas.bringObjectToFront(rect);
      return rect;
    }

    current.set({
      left: 0,
      top: 0,
      width,
      height,
      opacity: opts.opacity,
      fill: opts.fill,
      globalCompositeOperation: opts.globalCompositeOperation,
      selectable: false,
      evented: false,
    });
    this.markEffect(current, kind, opts.amount);
    this.canvas.bringObjectToFront(current);
    return current;
  }

  private removeOverlay(rect: EffectRect | null): null {
    if (rect && this.canvas.getObjects().includes(rect)) this.canvas.remove(rect);
    return null;
  }

  /** Rebind overlays after loadFromJSON / slide switch. */
  hydrate(): SlideBgEffects {
    this.vignetteRect = null;
    this.grainRect = null;
    this.blurMeta = null;
    this.warmthRect = null;

    for (const obj of this.canvas.getObjects()) {
      const node = obj as EffectRect;
      if (node.swibpEffect === "vignette") this.vignetteRect = node;
      else if (node.swibpEffect === "grain") this.grainRect = node;
      else if (node.swibpEffect === "blur") this.blurMeta = node;
      else if (node.isEffectLayer && !node.swibpEffect) {
        // Legacy unnamed effect rects — drop so they don't litter the doc.
        this.canvas.remove(obj);
      }
    }

    const bg = this.canvas.backgroundImage as BgImage | undefined;
    const fromMeta = this.blurMeta?.swibpEffectAmount ?? 0;
    const fromImage =
      bg instanceof Image && typeof bg.swibpBgBlur === "number" ? bg.swibpBgBlur : 0;
    this.bgBlur = fromMeta > 0 ? fromMeta : fromImage;
    if (this.bgBlur > 0.01) this.setBackgroundBlur(this.bgBlur);
    else if (this.blurMeta) this.blurMeta = this.removeOverlay(this.blurMeta);

    if (this.vignetteRect) {
      this.setVignette(this.vignetteRect.swibpEffectAmount ?? this.vignetteRect.opacity ?? 0);
    }
    if (this.grainRect) {
      void this.setGrain(this.grainRect.swibpEffectAmount ?? this.grainRect.opacity ?? 0);
    }

    this.stackEffects();
    return this.getSlideEffects();
  }

  getSlideEffects(): SlideBgEffects {
    return {
      vignette: this.vignetteRect?.swibpEffectAmount ?? 0,
      grain: this.grainRect?.swibpEffectAmount ?? 0,
      blur: this.bgBlur,
    };
  }

  private stackEffects() {
    if (this.grainRect) this.canvas.bringObjectToFront(this.grainRect);
    if (this.vignetteRect) this.canvas.bringObjectToFront(this.vignetteRect);
    if (this.warmthRect) this.canvas.bringObjectToFront(this.warmthRect);
  }

  private ensureBlurMeta(amount: number) {
    if (amount <= 0.01) {
      this.blurMeta = this.removeOverlay(this.blurMeta);
      return;
    }
    if (!this.blurMeta || !this.canvas.getObjects().includes(this.blurMeta)) {
      const rect = new Rect({
        left: 0,
        top: 0,
        width: 1,
        height: 1,
        opacity: 0,
        fill: "transparent",
        selectable: false,
        evented: false,
        excludeFromExport: false,
      }) as EffectRect;
      this.markEffect(rect, "blur", amount);
      this.canvas.add(rect);
      this.blurMeta = rect;
      return;
    }
    this.markEffect(this.blurMeta, "blur", amount);
  }

  public setVignette(intensity: number) {
    const amount = Math.min(1, Math.max(0, intensity));
    if (amount <= 0.01) {
      this.vignetteRect = this.removeOverlay(this.vignetteRect);
      this.canvas.requestRenderAll();
      return;
    }

    const { width, height } = this.getLogicalSize();
    const cornerRadius = Math.sqrt((width / 2) ** 2 + (height / 2) ** 2);

    const vignetteFill = new Gradient({
      type: "radial",
      coords: {
        r1: 0,
        r2: cornerRadius,
        x1: width / 2,
        y1: height / 2,
        x2: width / 2,
        y2: height / 2,
      },
      colorStops: [
        { offset: 0, color: "rgba(0,0,0,0)" },
        { offset: 0.5, color: "rgba(0,0,0,0)" },
        { offset: 1, color: "rgb(0,0,0)" },
      ],
    });

    this.vignetteRect = this.ensureOverlay(this.vignetteRect, "vignette", {
      amount,
      opacity: amount,
      fill: vignetteFill,
    });
    this.stackEffects();
    this.canvas.requestRenderAll();
  }

  /** @deprecated use setGrain */
  public async setNoise(intensity: number) {
    await this.setGrain(intensity);
  }

  public async setGrain(intensity: number) {
    const amount = Math.min(1, Math.max(0, intensity));
    if (amount <= 0.01) {
      this.grainRect = this.removeOverlay(this.grainRect);
      this.canvas.requestRenderAll();
      return;
    }

    await this.generateGrainPattern();
    this.grainRect = this.ensureOverlay(this.grainRect, "grain", {
      amount,
      opacity: Math.min(0.55, amount * 0.7),
      fill: EffectsManager.grainPattern,
      globalCompositeOperation: "overlay",
    });
    this.stackEffects();
    this.canvas.requestRenderAll();
  }

  /** Warmth: -1 cool … 0 … +1 warm. Slide overlay (not persisted as swibpEffect). */
  public setWarmth(value: number) {
    if (Math.abs(value) < 0.01) {
      if (this.warmthRect) {
        this.canvas.remove(this.warmthRect);
        this.warmthRect = null;
      }
      this.canvas.requestRenderAll();
      return;
    }

    const warm = value > 0;
    const { width, height } = this.getLogicalSize();
    if (!this.warmthRect || !this.canvas.getObjects().includes(this.warmthRect)) {
      this.warmthRect = new Rect({
        left: 0,
        top: 0,
        width,
        height,
        selectable: false,
        evented: false,
        opacity: Math.min(0.55, Math.abs(value) * 0.5),
        fill: warm ? "rgb(255, 140, 50)" : "rgb(60, 120, 220)",
        globalCompositeOperation: "soft-light",
      });
      (this.warmthRect as EffectRect).isEffectLayer = true;
      this.canvas.add(this.warmthRect);
    } else {
      this.warmthRect.set({
        width,
        height,
        opacity: Math.min(0.55, Math.abs(value) * 0.5),
        fill: warm ? "rgb(255, 140, 50)" : "rgb(60, 120, 220)",
        globalCompositeOperation: "soft-light",
      });
    }
    this.stackEffects();
    this.canvas.requestRenderAll();
  }

  private applyBackgroundBlur(amount: number) {
    const bg = this.canvas.backgroundImage;
    if (!(bg instanceof Image)) return false;

    const target = bg as BgImage;
    const blurValue = Math.min(1, Math.max(0, amount / 40));
    const next = (target.filters ?? []).filter((f) => !(f instanceof filters.Blur));
    if (blurValue > 0.001) next.push(new filters.Blur({ blur: blurValue }));
    target.filters = next;
    target.swibpBgBlur = amount;
    target.applyFilters();
    return true;
  }

  /**
   * Blur the slide background image (0–40).
   * Solid / gradient fills have nothing to blur — amount is kept for when an image is set.
   */
  public setBackgroundBlur(amount: number) {
    this.bgBlur = Math.min(40, Math.max(0, amount));
    this.ensureBlurMeta(this.bgBlur);
    if (this.canvas.backgroundImage instanceof Image) {
      this.applyBackgroundBlur(this.bgBlur);
    }
    this.canvas.requestRenderAll();
  }

  /** Re-apply stored blur after background image changes. */
  public refreshBackgroundBlur() {
    if (this.bgBlur > 0.01) this.applyBackgroundBlur(this.bgBlur);
  }

  /** Active Fabric image only — never falls back to slide background. */
  resolveImageTarget(): Image | null {
    const active = this.canvas.getActiveObject();
    return active instanceof Image ? active : null;
  }

  public setImageAdjustments(adj: ImageAdjustments): boolean {
    const target = this.resolveImageTarget();
    if (!target) return false;

    const next = (target.filters ?? []).filter(
      (f) => !IMAGE_FILTER_CTORS.some((Ctor) => f instanceof Ctor),
    );

    const blurValue = Math.min(1, Math.max(0, adj.blur / 40));
    if (blurValue > 0.001) next.push(new filters.Blur({ blur: blurValue }));
    if (Math.abs(adj.brightness) > 0.001) {
      next.push(new filters.Brightness({ brightness: adj.brightness }));
    }
    if (Math.abs(adj.contrast) > 0.001) {
      next.push(new filters.Contrast({ contrast: adj.contrast }));
    }
    if (Math.abs(adj.saturation) > 0.001) {
      next.push(new filters.Saturation({ saturation: adj.saturation }));
    }
    if (Math.abs(adj.hue) > 0.001) {
      next.push(new filters.HueRotation({ rotation: adj.hue }));
    }

    target.filters = next;
    target.applyFilters();
    this.canvas.requestRenderAll();
    return true;
  }

  /** @deprecated use setImageAdjustments — only updates Blur filter */
  public setBlur(amount: number) {
    const target = this.resolveImageTarget();
    if (!target) return;

    const blurValue = Math.min(1, Math.max(0, amount / 40));
    const next = (target.filters ?? []).filter((f) => !(f instanceof filters.Blur));
    if (blurValue > 0.001) next.push(new filters.Blur({ blur: blurValue }));
    target.filters = next;
    target.applyFilters();
    this.canvas.requestRenderAll();
  }

  public clearAll() {
    this.setVignette(0);
    void this.setGrain(0);
    this.setWarmth(0);
    this.setBackgroundBlur(0);
    this.setImageAdjustments({
      blur: 0,
      brightness: 0,
      contrast: 0,
      saturation: 0,
      hue: 0,
    });
  }

  public onCanvasResize() {
    const state = this.getSlideEffects();
    if (state.vignette > 0) this.setVignette(state.vignette);
    if (state.grain > 0) void this.setGrain(state.grain);
    if (this.warmthRect) {
      const warm =
        typeof this.warmthRect.fill === "string" && this.warmthRect.fill.includes("255");
      const sign = warm ? 1 : -1;
      this.setWarmth(sign * ((this.warmthRect.opacity || 0.25) / 0.5));
    }
  }
}
