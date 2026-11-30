import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7 11.14 L7 2 L4.18 2 A1.99 1.99 0 0 0 2 4 L2 9.14 A1.99 1.99 0 0 0 4.18 11.14 Z"/><path d="M7 11.14 L10.42 17.7 C12.01 17.7 12.98 16.50 12.7 14.90 L12.13 12 L16.40 12 A1.99 1.99 0 0 0 18.34 9.54 L17.08 4.11 A2.85 2.85 0 0 0 14.29 2 L7 2"/>';
const s20 = '<path d="M7 11.14 L7 2 L4.18 2 A1.99 1.99 0 0 0 2 4 L2 9.14 A1.99 1.99 0 0 0 4.18 11.14 Z" fill="currentColor"/><path d="M7 11.14 L10.42 17.7 C12.01 17.7 12.98 16.50 12.7 14.90 L12.13 12 L16.40 12 A1.99 1.99 0 0 0 18.34 9.54 L17.08 4.11 A2.85 2.85 0 0 0 14.29 2 L7 2 Z" fill="currentColor"/>';
const o16 = '<path d="M5.25 9.06 L5.25 1.75 L3.28 1.75 A1.59 1.59 0 0 0 1.75 3.35 L1.75 7.46 A1.59 1.59 0 0 0 3.28 9.06 Z"/><path d="M5.25 9.06 L7.98 14.31 C9.26 14.31 10.03 13.35 9.81 12.07 L9.35 9.75 L12.77 9.75 A1.59 1.59 0 0 0 14.32 7.78 L13.32 3.44 A2.28 2.28 0 0 0 11.08 1.75 L5.25 1.75"/>';
const s16 = '<path d="M5.25 9.06 L5.25 1.75 L3.28 1.75 A1.59 1.59 0 0 0 1.75 3.35 L1.75 7.46 A1.59 1.59 0 0 0 3.28 9.06 Z" fill="currentColor"/><path d="M5.25 9.06 L7.98 14.31 C9.26 14.31 10.03 13.35 9.81 12.07 L9.35 9.75 L12.77 9.75 A1.59 1.59 0 0 0 14.32 7.78 L13.32 3.44 A2.28 2.28 0 0 0 11.08 1.75 L5.25 1.75 Z" fill="currentColor"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Thumbs down (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ThumbsDownIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
