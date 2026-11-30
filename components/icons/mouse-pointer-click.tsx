import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M9.39 7.92 L15.70 10.34 A1.08 1.08 0 0 1 15.76 12.34 L13.64 13.30 A0.68 0.68 0 0 0 13.30 13.64 L12.34 15.76 A1.08 1.08 0 0 1 10.34 15.70 L7.92 9.39 A1.14 1.14 0 0 1 9.39 7.92 Z"/><path d="M7 1.01 L7 3.29 M1.01 7 L3.29 7 M2.72 2.72 L4.15 4.15"/>';
const s20 = '<path d="M9.39 7.92 L15.70 10.34 A1.08 1.08 0 0 1 15.76 12.34 L13.64 13.30 A0.68 0.68 0 0 0 13.30 13.64 L12.34 15.76 A1.08 1.08 0 0 1 10.34 15.70 L7.92 9.39 A1.14 1.14 0 0 1 9.39 7.92 Z" fill="currentColor"/><path d="M7 1.01 L7 3.29 M1.01 7 L3.29 7 M2.72 2.72 L4.15 4.15"/>';
const o16 = '<path d="M7.66 6.48 L12.71 8.42 A0.86 0.86 0 0 1 12.76 10.02 L11.06 10.79 A0.54 0.54 0 0 0 10.79 11.06 L10.02 12.76 A0.86 0.86 0 0 1 8.42 12.71 L6.48 7.66 A0.91 0.91 0 0 1 7.66 6.48 Z"/><path d="M5.75 0.96 L5.75 2.78 M0.96 5.75 L2.78 5.75 M2.33 2.33 L3.47 3.47"/>';
const s16 = '<path d="M7.66 6.48 L12.71 8.42 A0.86 0.86 0 0 1 12.76 10.02 L11.06 10.79 A0.54 0.54 0 0 0 10.79 11.06 L10.02 12.76 A0.86 0.86 0 0 1 8.42 12.71 L6.48 7.66 A0.91 0.91 0 0 1 7.66 6.48 Z" fill="currentColor"/><path d="M5.75 0.96 L5.75 2.78 M0.96 5.75 L2.78 5.75 M2.33 2.33 L3.47 3.47"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Mouse pointer click (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MousePointerClickIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
