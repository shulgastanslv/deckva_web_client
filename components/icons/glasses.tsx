import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="5.2" cy="11.86" r="3.2"/><circle cx="14.8" cy="11.86" r="3.2"/><path d="M8.4 11.86 A1.6 1.6 0 0 1 11.6 11.86 M2 11.86 L3.6 5.2 A1.6 1.6 0 0 1 5.2 3.86 M18 11.86 L16.4 5.2 A1.6 1.6 0 0 0 14.8 3.86"/>';
const s20 = '<circle cx="5.2" cy="11.86" r="3.2" fill="currentColor"/><circle cx="14.8" cy="11.86" r="3.2" fill="currentColor"/><path d="M8.4 11.86 A1.6 1.6 0 0 1 11.6 11.86 M2 11.86 L3.6 5.2 A1.6 1.6 0 0 1 5.2 3.86 M18 11.86 L16.4 5.2 A1.6 1.6 0 0 0 14.8 3.86"/>';
const o16 = '<circle cx="4.16" cy="9.49" r="2.56"/><circle cx="11.84" cy="9.49" r="2.56"/><path d="M6.72 9.49 A1.28 1.28 0 0 1 9.28 9.49 M1.6 9.49 L2.88 4.16 A1.28 1.28 0 0 1 4.16 3.09 M14.4 9.49 L13.12 4.16 A1.28 1.28 0 0 0 11.84 3.09"/>';
const s16 = '<circle cx="4.16" cy="9.49" r="2.56" fill="currentColor"/><circle cx="11.84" cy="9.49" r="2.56" fill="currentColor"/><path d="M6.72 9.49 A1.28 1.28 0 0 1 9.28 9.49 M1.6 9.49 L2.88 4.16 A1.28 1.28 0 0 1 4.16 3.09 M14.4 9.49 L13.12 4.16 A1.28 1.28 0 0 0 11.84 3.09"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Glasses (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GlassesIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
