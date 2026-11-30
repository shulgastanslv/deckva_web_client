import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 3.2 L2 16.93 M2 14 L18 14 M18 16.93 L18 10.8 A2.66 2.66 0 0 0 15.42 8 L9 8 L9 14"/><path d="M5.2 9 L5.8 9 A1.06 1.06 0 0 1 7 10.2 L7 10.8 A1.06 1.06 0 0 1 5.8 12 L5.2 12 A1.06 1.06 0 0 1 4 10.8 L4 10.2 A1.06 1.06 0 0 1 5.2 9 Z" fill="currentColor" stroke="none"/>';
const s20 = '<path d="M2 3.2 L2 16.93 M2 14 L18 14 M18 16.93 L18 10.8 A2.66 2.66 0 0 0 15.42 8 L9 8 L9 14"/><path d="M9 14 L9 8 L15.42 8 A2.66 2.66 0 0 1 18 10.8 L18 14 Z" fill="currentColor"/><path d="M5.2 9 L5.8 9 A1.06 1.06 0 0 1 7 10.2 L7 10.8 A1.06 1.06 0 0 1 5.8 12 L5.2 12 A1.06 1.06 0 0 1 4 10.8 L4 10.2 A1.06 1.06 0 0 1 5.2 9 Z" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M1.75 2.91 L1.75 13.59 M1.75 11.25 L14.25 11.25 M14.25 13.59 L14.25 8.95 A2.13 2.13 0 0 0 12.10 6.75 L6.75 6.75 L6.75 11.25"/><path d="M4.05 7.75 L4.45 7.75 A0.85 0.85 0 0 1 5.25 8.55 L5.25 8.95 A0.85 0.85 0 0 1 4.45 9.75 L4.05 9.75 A0.85 0.85 0 0 1 3.25 8.95 L3.25 8.55 A0.85 0.85 0 0 1 4.05 7.75 Z" fill="currentColor" stroke="none"/>';
const s16 = '<path d="M1.75 2.91 L1.75 13.59 M1.75 11.25 L14.25 11.25 M14.25 13.59 L14.25 8.95 A2.13 2.13 0 0 0 12.10 6.75 L6.75 6.75 L6.75 11.25"/><path d="M6.75 11.25 L6.75 6.75 L12.10 6.75 A2.13 2.13 0 0 1 14.25 8.95 L14.25 11.25 Z" fill="currentColor"/><path d="M4.05 7.75 L4.45 7.75 A0.85 0.85 0 0 1 5.25 8.55 L5.25 8.95 A0.85 0.85 0 0 1 4.45 9.75 L4.05 9.75 A0.85 0.85 0 0 1 3.25 8.95 L3.25 8.55 A0.85 0.85 0 0 1 4.05 7.75 Z" fill="currentColor" stroke="none"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Bed (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BedIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
