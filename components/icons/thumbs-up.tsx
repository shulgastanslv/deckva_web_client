import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7 8.85 L7 18 L4.18 18 A1.99 1.99 0 0 1 2 16 L2 10.85 A1.99 1.99 0 0 1 4.18 8.85 Z"/><path d="M7 8.85 L10.42 2.3 C12.01 2.3 12.98 3.49 12.7 5.09 L12.13 8 L16.40 8 A1.99 1.99 0 0 1 18.34 10.45 L17.08 15.88 A2.85 2.85 0 0 1 14.29 18 L7 18"/>';
const s20 = '<path d="M7 8.85 L7 18 L4.18 18 A1.99 1.99 0 0 1 2 16 L2 10.85 A1.99 1.99 0 0 1 4.18 8.85 Z" fill="currentColor"/><path d="M7 8.85 L10.42 2.3 C12.01 2.3 12.98 3.49 12.7 5.09 L12.13 8 L16.40 8 A1.99 1.99 0 0 1 18.34 10.45 L17.08 15.88 A2.85 2.85 0 0 1 14.29 18 L7 18 Z" fill="currentColor"/>';
const o16 = '<path d="M5.25 6.93 L5.25 14.25 L3.28 14.25 A1.59 1.59 0 0 1 1.75 12.65 L1.75 8.53 A1.59 1.59 0 0 1 3.28 6.93 Z"/><path d="M5.25 6.93 L7.98 1.69 C9.26 1.69 10.03 2.64 9.81 3.92 L9.35 6.25 L12.77 6.25 A1.59 1.59 0 0 1 14.32 8.21 L13.32 12.55 A2.28 2.28 0 0 1 11.08 14.25 L5.25 14.25"/>';
const s16 = '<path d="M5.25 6.93 L5.25 14.25 L3.28 14.25 A1.59 1.59 0 0 1 1.75 12.65 L1.75 8.53 A1.59 1.59 0 0 1 3.28 6.93 Z" fill="currentColor"/><path d="M5.25 6.93 L7.98 1.69 C9.26 1.69 10.03 2.64 9.81 3.92 L9.35 6.25 L12.77 6.25 A1.59 1.59 0 0 1 14.32 8.21 L13.32 12.55 A2.28 2.28 0 0 1 11.08 14.25 L5.25 14.25 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Thumbs up (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ThumbsUpIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
