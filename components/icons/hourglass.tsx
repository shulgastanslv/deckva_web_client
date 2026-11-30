import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5 2 L5 3.93 C5 6.41 7.05 8.23 10 10 C7.05 11.76 5 13.58 5 16.06 L5 18 M15 2 L15 3.93 C15 6.41 12.94 8.23 10 10 C12.94 11.76 15 13.58 15 16.06 L15 18 M3.06 2 L16.93 2 M3.06 18 L16.93 18"/><path d="M7.35 17.17 C7.70 15.79 8.76 14.96 10 14.96 C11.23 14.96 12.29 15.79 12.64 17.17 Z" fill="currentColor" stroke="none"/>';
const s20 = '<path d="M5 2 L15 2 L15 3.93 C15 6.41 12.94 8.23 10 10 C12.94 11.76 15 13.58 15 16.06 L15 18 L5 18 L5 16.06 C5 13.58 7.05 11.76 10 10 C7.05 8.23 5 6.41 5 3.93 Z" fill="currentColor"/><path d="M3.06 2 L16.93 2 M3.06 18 L16.93 18"/>';
const o16 = '<path d="M4.25 1.75 L4.25 3.25 C4.25 5.19 5.79 6.62 8 8 C5.79 9.37 4.25 10.80 4.25 12.74 L4.25 14.25 M11.75 1.75 L11.75 3.25 C11.75 5.19 10.20 6.62 8 8 C10.20 9.37 11.75 10.80 11.75 12.74 L11.75 14.25 M2.70 1.75 L13.29 1.75 M2.70 14.25 L13.29 14.25"/><path d="M6.01 13.60 C6.27 12.52 7.07 11.87 8 11.87 C8.92 11.87 9.72 12.52 9.98 13.60 Z" fill="currentColor" stroke="none"/>';
const s16 = '<path d="M4.25 1.75 L11.75 1.75 L11.75 3.25 C11.75 5.19 10.20 6.62 8 8 C10.20 9.37 11.75 10.80 11.75 12.74 L11.75 14.25 L4.25 14.25 L4.25 12.74 C4.25 10.80 5.79 9.37 8 8 C5.79 6.62 4.25 5.19 4.25 3.25 Z" fill="currentColor"/><path d="M2.70 1.75 L13.29 1.75 M2.70 14.25 L13.29 14.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Hourglass (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function HourglassIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
