import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.14 2 L12.85 2 A1.54 1.54 0 0 1 14.27 2.86 L16.20 6.95 A1.54 1.54 0 0 1 14.79 9 L5.20 9 A1.54 1.54 0 0 1 3.79 6.95 L5.73 2.86 A1.54 1.54 0 0 1 7.14 2 Z"/><path d="M10 9 L10 18 M5.58 18 L14.41 18"/>';
const s20 = '<path d="M7.14 2 L12.85 2 A1.54 1.54 0 0 1 14.27 2.86 L16.20 6.95 A1.54 1.54 0 0 1 14.79 9 L5.20 9 A1.54 1.54 0 0 1 3.79 6.95 L5.73 2.86 A1.54 1.54 0 0 1 7.14 2 Z" fill="currentColor"/><path d="M10 9 L10 18 M5.58 18 L14.41 18"/>';
const o16 = '<path d="M5.96 1.75 L10.53 1.75 A1.23 1.23 0 0 1 11.66 2.48 L13.21 6 A1.23 1.23 0 0 1 12.08 7.75 L4.41 7.75 A1.23 1.23 0 0 1 3.28 6 L4.83 2.48 A1.23 1.23 0 0 1 5.96 1.75 Z"/><path d="M8.25 7.75 L8.25 14.25 M4.71 14.25 L11.78 14.25"/>';
const s16 = '<path d="M5.96 1.75 L10.53 1.75 A1.23 1.23 0 0 1 11.66 2.48 L13.21 6 A1.23 1.23 0 0 1 12.08 7.75 L4.41 7.75 A1.23 1.23 0 0 1 3.28 6 L4.83 2.48 A1.23 1.23 0 0 1 5.96 1.75 Z" fill="currentColor"/><path d="M8.25 7.75 L8.25 14.25 M4.71 14.25 L11.78 14.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Lamp (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function LampIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
