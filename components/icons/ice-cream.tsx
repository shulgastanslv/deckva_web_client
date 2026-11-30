import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.82 7.12 A5.17 5.17 0 0 1 15.17 7.12 A1.43 1.43 0 0 1 15.17 10 L4.82 10 A1.43 1.43 0 0 1 4.82 7.12 Z"/><path d="M5.69 10 L9.19 17.75 A0.88 0.88 0 0 0 10.80 17.75 L14.31 10"/><path d="M7.12 13.44 L12.87 11.43"/>';
const s20 = '<path d="M4.82 7.12 A5.17 5.17 0 0 1 15.17 7.12 A1.43 1.43 0 0 1 15.17 10 L4.82 10 A1.43 1.43 0 0 1 4.82 7.12 Z" fill="currentColor"/><path d="M5.69 10 L9.19 17.75 A0.88 0.88 0 0 0 10.80 17.75 L14.31 10"/><path d="M7.12 13.44 L12.87 11.43"/>';
const o16 = '<path d="M3.86 5.45 A4.13 4.13 0 0 1 12.13 5.45 A1.14 1.14 0 0 1 12.13 7.75 L3.86 7.75 A1.14 1.14 0 0 1 3.86 5.45 Z"/><path d="M4.55 7.75 L7.35 13.95 A0.70 0.70 0 0 0 8.64 13.95 L11.44 7.75"/><path d="M5.70 10.50 L10.29 8.89"/>';
const s16 = '<path d="M3.86 5.45 A4.13 4.13 0 0 1 12.13 5.45 A1.14 1.14 0 0 1 12.13 7.75 L3.86 7.75 A1.14 1.14 0 0 1 3.86 5.45 Z" fill="currentColor"/><path d="M4.55 7.75 L7.35 13.95 A0.70 0.70 0 0 0 8.64 13.95 L11.44 7.75"/><path d="M5.70 10.50 L10.29 8.89"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Ice cream (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function IceCreamIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
