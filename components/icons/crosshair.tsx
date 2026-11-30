import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><path d="M10 2 L10 5.86 M10 14.13 L10 18 M2 10 L5.86 10 M14.13 10 L18 10"/>';
const o16 = '<path d="M1.85 8.25 A6.4 6.4 0 1 0 14.65 8.25 A6.4 6.4 0 1 0 1.85 8.25 Z"/><path d="M8.25 1.85 L8.25 4.94 M8.25 11.56 L8.25 14.65 M1.85 8.25 L4.94 8.25 M11.56 8.25 L14.65 8.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Crosshair (Navigation). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CrosshairIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
