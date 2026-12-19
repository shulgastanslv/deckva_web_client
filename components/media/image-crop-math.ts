export const DEG = Math.PI / 180;

/** The smallest scale at which the image, turned by theta, still covers a W × H window. */
export function coverScale(w: number, h: number, W: number, H: number, theta: number) {
  const c = Math.abs(Math.cos(theta));
  const s = Math.abs(Math.sin(theta));
  return Math.max((W * c + H * s) / w, (W * s + H * c) / h);
}

/** How far the window's centre may sit from the image's centre, in the image's own turned frame. */
export function slack(w: number, h: number, W: number, H: number, theta: number, scale: number) {
  const c = Math.abs(Math.cos(theta));
  const s = Math.abs(Math.sin(theta));
  return { u: Math.max(0, (w * scale - (W * c + H * s)) / 2), v: Math.max(0, (h * scale - (W * s + H * c)) / 2) };
}

/** Keeps a pan inside what the window allows, worked out in the image's frame and turned back. */
export function clampPan(px: number, py: number, w: number, h: number, W: number, H: number, theta: number, scale: number) {
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  // The window's offset from the image centre is -pan; into the image frame by -theta.
  let u = -px * cos - py * sin;
  let v = px * sin - py * cos;
  const lim = slack(w, h, W, H, theta, scale);
  u = Math.max(-lim.u, Math.min(lim.u, u));
  v = Math.max(-lim.v, Math.min(lim.v, v));
  return { x: -(u * cos - v * sin), y: -(u * sin + v * cos) };
}

/* ── rubber band ────────────────────────────────────────── */

/**
 * Сопротивление при вытягивании за край.
 * `offset` — насколько палец ушёл за границу (px, со знаком),
 * `dimension` — размер окна по этой оси. Возвращает сжатое смещение
 * того же знака, по модулю всегда меньше |offset|.
 */
export function rubberBand(offset: number, dimension: number): number {
  if (!Number.isFinite(offset) || !Number.isFinite(dimension) || dimension <= 0) return 0;
  return offset / (1 + Math.abs(offset) / dimension);
}

/* ── inertia ────────────────────────────────────────────── */

/**
 * Куда «долетит» пан после отпускания пальца.
 * `velocity` — px/ms (как `(end.x - first.x) / span` в ImageCrop),
 * `friction` ∈ [0, 1). Сумма геометрической прогрессии: v / (1 − f).
 */
export function projectInertia(position: number, velocity: number, friction: number): number {
  if (!Number.isFinite(velocity) || friction <= 0 || friction >= 1) return position;
  return position + velocity / (1 - friction);
}

/* ── spring ─────────────────────────────────────────────── */

export interface Spring {
  /** Текущее (анимируемое) значение — то, что рисуется. */
  get(): number;
  /** Целевое значение — куда едет пружина. */
  getTarget(): number;
  /** Запустить анимацию к новому значению. */
  set(target: number): void;
  /** Мгновенно поставить значение и цель без анимации. `paint` не зовётся. */
  jump(value: number): void;
}

export interface SpringConfig {
  stiffness: number;
  damping: number;
}

/**
 * Демпфированная пружина для одного скаляра.
 * Интегрирует F = −k·(x − target) − c·v через requestAnimationFrame,
 * на каждом кадре зовёт `paint()`, останавливается когда
 * |x − target| < epsilon и |v| < epsilon.
 *
 * `jump()` НЕ вызывает `paint()` — вызывающий код должен сам
 * перерисовать/пересчитать (ImageCrop делает это через `settle()` / `paint()`).
 */
export function createSpring(
  initial: number,
  config: SpringConfig,
  paint: () => void,
  epsilon = 0.01,
): Spring {
  let value = initial;
  let target = initial;
  let velocity = 0;
  let raf = 0;
  let last = 0;

  const step = (now: number) => {
    raf = 0;
    if (!last) last = now;
    // Ограничиваем dt, чтобы фоновая вкладка не разнесла интегратор.
    const dt = Math.min(0.032, Math.max(0, (now - last) / 1000));
    last = now;

    const a = -config.stiffness * (value - target) - config.damping * velocity;
    velocity += a * dt;
    value += velocity * dt;

    paint();

    if (Math.abs(value - target) < epsilon && Math.abs(velocity) < epsilon) {
      value = target;
      velocity = 0;
      last = 0;
      paint();
      return;
    }
    raf = requestAnimationFrame(step);
  };

  const start = () => {
    if (raf) return;
    last = 0;
    raf = requestAnimationFrame(step);
  };

  return {
    get: () => value,
    getTarget: () => target,
    set(next: number) {
      target = next;
      start();
    },
    jump(next: number) {
      target = next;
      value = next;
      velocity = 0;
      last = 0;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
  };
}