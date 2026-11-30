import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.97 5.73 L10.24 7.84 A2.56 2.56 0 0 1 10.24 12.15 L6.97 14.27 A2.56 2.56 0 0 1 3 12.11 L3 7.88 A2.56 2.56 0 0 1 6.97 5.73 Z"/><path d="M17 3.73 L17 16.27"/>';
const s20 = '<path d="M6.97 5.73 L10.24 7.84 A2.56 2.56 0 0 1 10.24 12.15 L6.97 14.27 A2.56 2.56 0 0 1 3 12.11 L3 7.88 A2.56 2.56 0 0 1 6.97 5.73 Z" fill="currentColor"/><path d="M17 3.73 L17 16.27"/>';
const o16 = '<path d="M5.87 4.58 L8.44 6.27 A2.05 2.05 0 0 1 8.44 9.72 L5.87 11.41 A2.05 2.05 0 0 1 2.75 9.69 L2.75 6.30 A2.05 2.05 0 0 1 5.87 4.58 Z"/><path d="M13.75 2.98 L13.75 13.01"/>';
const s16 = '<path d="M5.87 4.58 L8.44 6.27 A2.05 2.05 0 0 1 8.44 9.72 L5.87 11.41 A2.05 2.05 0 0 1 2.75 9.69 L2.75 6.30 A2.05 2.05 0 0 1 5.87 4.58 Z" fill="currentColor"/><path d="M13.75 2.98 L13.75 13.01"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Skip forward (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SkipForwardIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
