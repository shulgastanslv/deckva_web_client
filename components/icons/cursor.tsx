import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.63 3.74 L14.64 7.41 A1.29 1.29 0 0 1 14.50 9.85 L11.34 10.74 A0.87 0.87 0 0 0 10.74 11.34 L9.85 14.50 A1.29 1.29 0 0 1 7.41 14.64 L3.74 5.63 A1.45 1.45 0 0 1 5.63 3.74 Z"/>';
const s20 = '<path d="M5.63 3.74 L14.64 7.41 A1.29 1.29 0 0 1 14.50 9.85 L11.34 10.74 A0.87 0.87 0 0 0 10.74 11.34 L9.85 14.50 A1.29 1.29 0 0 1 7.41 14.64 L3.74 5.63 A1.45 1.45 0 0 1 5.63 3.74 Z" fill="currentColor"/>';
const o16 = '<path d="M4.51 2.99 L11.71 5.93 A1.03 1.03 0 0 1 11.60 7.88 L9.07 8.59 A0.69 0.69 0 0 0 8.59 9.07 L7.88 11.60 A1.03 1.03 0 0 1 5.93 11.71 L2.99 4.51 A1.16 1.16 0 0 1 4.51 2.99 Z"/>';
const s16 = '<path d="M4.51 2.99 L11.71 5.93 A1.03 1.03 0 0 1 11.60 7.88 L9.07 8.59 A0.69 0.69 0 0 0 8.59 9.07 L7.88 11.60 A1.03 1.03 0 0 1 5.93 11.71 L2.99 4.51 A1.16 1.16 0 0 1 4.51 2.99 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Cursor (Design). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CursorIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
