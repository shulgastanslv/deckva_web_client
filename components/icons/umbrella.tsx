import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 0 1 18 10 Z"/><path d="M10 10 L10 15.67 A1.80 1.80 0 0 1 6.38 15.67"/>';
const s20 = '<path d="M2 10 A8 8 0 0 1 18 10 Z" fill="currentColor"/><path d="M10 10 L10 15.67 A1.80 1.80 0 0 1 6.38 15.67"/>';
const o16 = '<path d="M1.35 8 A6.4 6.4 0 0 1 14.15 8 Z"/><path d="M7.75 8 L7.75 12.54 A1.44 1.44 0 0 1 4.86 12.54"/>';
const s16 = '<path d="M1.35 8 A6.4 6.4 0 0 1 14.15 8 Z" fill="currentColor"/><path d="M7.75 8 L7.75 12.54 A1.44 1.44 0 0 1 4.86 12.54"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Umbrella (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function UmbrellaIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
