import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M13.03 5.73 L9.75 7.84 A2.56 2.56 0 0 0 9.75 12.15 L13.03 14.27 A2.56 2.56 0 0 0 17 12.11 L17 7.88 A2.56 2.56 0 0 0 13.03 5.73 Z"/><path d="M3 3.73 L3 16.27"/>';
const s20 = '<path d="M13.03 5.73 L9.75 7.84 A2.56 2.56 0 0 0 9.75 12.15 L13.03 14.27 A2.56 2.56 0 0 0 17 12.11 L17 7.88 A2.56 2.56 0 0 0 13.03 5.73 Z" fill="currentColor"/><path d="M3 3.73 L3 16.27"/>';
const o16 = '<path d="M10.13 4.58 L7.55 6.27 A2.05 2.05 0 0 0 7.55 9.72 L10.13 11.41 A2.05 2.05 0 0 0 13.25 9.69 L13.25 6.30 A2.05 2.05 0 0 0 10.13 4.58 Z"/><path d="M2.25 2.98 L2.25 13.01"/>';
const s16 = '<path d="M10.13 4.58 L7.55 6.27 A2.05 2.05 0 0 0 7.55 9.72 L10.13 11.41 A2.05 2.05 0 0 0 13.25 9.69 L13.25 6.30 A2.05 2.05 0 0 0 10.13 4.58 Z" fill="currentColor"/><path d="M2.25 2.98 L2.25 13.01"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Skip back (Media). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SkipBackIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
