import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.58 3.74 L14.23 7.06 A1.42 1.42 0 0 1 14.31 9.69 L11.43 11.00 A0.85 0.85 0 0 0 11.00 11.43 L9.69 14.31 A1.42 1.42 0 0 1 7.06 14.23 L3.74 5.58 A1.42 1.42 0 0 1 5.58 3.74 Z"/><path d="M13.99 13.99 L17.69 17.69"/>';
const s20 = '<path d="M5.58 3.74 L14.23 7.06 A1.42 1.42 0 0 1 14.31 9.69 L11.43 11.00 A0.85 0.85 0 0 0 11.00 11.43 L9.69 14.31 A1.42 1.42 0 0 1 7.06 14.23 L3.74 5.58 A1.42 1.42 0 0 1 5.58 3.74 Z" fill="currentColor"/><path d="M13.99 13.99 L17.69 17.69"/>';
const o16 = '<path d="M4.46 2.99 L11.39 5.65 A1.14 1.14 0 0 1 11.45 7.75 L9.14 8.80 A0.68 0.68 0 0 0 8.80 9.14 L7.75 11.45 A1.14 1.14 0 0 1 5.65 11.39 L2.99 4.46 A1.14 1.14 0 0 1 4.46 2.99 Z"/><path d="M11.19 11.19 L14.15 14.15"/>';
const s16 = '<path d="M4.46 2.99 L11.39 5.65 A1.14 1.14 0 0 1 11.45 7.75 L9.14 8.80 A0.68 0.68 0 0 0 8.80 9.14 L7.75 11.45 A1.14 1.14 0 0 1 5.65 11.39 L2.99 4.46 A1.14 1.14 0 0 1 4.46 2.99 Z" fill="currentColor"/><path d="M11.19 11.19 L14.15 14.15"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Mouse pointer (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MousePointerIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
