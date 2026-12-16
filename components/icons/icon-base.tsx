import { useId, type SVGProps } from 'react';

export type IconVariant = 'outline' | 'solid';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'children' | 'dangerouslySetInnerHTML'> {
  /** Rendered size in px. 17 and below use the drawing fitted to 16 px; above 20 the line grows slower than the icon. */
  size?: number;
  /** Outline (default) or Solid, the filled version for selected and pressed states. */
  variant?: IconVariant;
  /**
   * The selected state, with motion: the icon fills from outline to solid when this turns true and empties when it
   * turns false (about 150 ms, instant with reduced motion). Takes over from variant. Mark the state on the control as
   * well, e.g. aria-current on a nav link or aria-pressed on a toggle.
   */
  active?: boolean;
  /** Accessible name. Without it the icon is decorative and hidden from screen readers. */
  label?: string;
}

/** The four drawings of one icon: outline and solid, at 20 px and fitted to 16 px. */
export interface IconData {
  o20: string;
  s20: string;
  o16: string;
  s16: string;
}

/** Line weight in viewBox units: 1.5 at 16, 1.75 at 20, and above 20 it grows slower than the icon (about 3 px at 48). */
export const iconStroke = (size: number) => (size <= 17 ? 1.5 : size > 20 ? 1.75 * Math.pow(size / 20, -0.4) : 1.75);

/**
 * The fill between outline and solid, shared by every icon (React 19 puts it in the head once). Going solid, the fill
 * arrives first and the outline leaves under it; going back, the outline returns first and the fill leaves over it, so
 * the line never thins halfway.
 */
const ACTIVE_CSS = ".hl-sel>.hl-o{transition:opacity 70ms linear}.hl-sel>.hl-s{opacity:0;transition:opacity 120ms cubic-bezier(.22,1,.36,1) 30ms}.hl-sel[data-active]>.hl-s{opacity:1;transition-delay:0ms}.hl-sel[data-active]>.hl-o{opacity:0;transition-delay:80ms}@media (prefers-reduced-motion:reduce){.hl-sel>g{transition:none!important}}";

/** Draws one Hairline icon. Mask ids are made unique per instance, so cut-outs work wherever an icon appears twice. */
export function HairlineIcon({ data, size = 20, variant = 'outline', active, label, className, ...rest }: IconProps & { data: IconData }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const small = size <= 17;
  const grid = small ? 16 : 20;
  const outline = small ? data.o16 : data.o20;
  const solid = small ? data.s16 : data.s20;
  // line glyphs (arrows, x, plus) have no inside to fill, so they have nothing to fade
  const fades = active !== undefined && solid !== outline;
  const body = fades
    ? `<g class="hl-o">${outline.replaceAll('__ID__', `hl${uid}o-`)}</g><g class="hl-s">${solid.replaceAll('__ID__', `hl${uid}s-`)}</g>`
    : ((active ?? variant === 'solid') ? solid : outline).replaceAll('__ID__', `hl${uid}-`);
  const svg = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${grid} ${grid}`}
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={+iconStroke(size).toFixed(3)}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      className={fades ? (className ? `hl-sel ${className}` : 'hl-sel') : className}
      data-active={fades && active ? '' : undefined}
      {...rest}
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
  if (!fades) return svg;
  return (
    <>
      <style href="hairline-icon-active" precedence="default">
        {ACTIVE_CSS}
      </style>
      {svg}
    </>
  );
}
