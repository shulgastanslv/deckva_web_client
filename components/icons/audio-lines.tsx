import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3 8.44 L3 11.56 M6 5.32 L6 14.68 M10 2.72 L10 17.28 M14 6.36 L14 13.64 M17 7.92 L17 12.08"/>';
const o16 = '<path d="M2.25 6.75 L2.25 9.24 M5.25 4.25 L5.25 11.74 M8.25 2.17 L8.25 13.82 M10.75 5.08 L10.75 10.91 M13.75 6.33 L13.75 9.66"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Audio lines (AI). Outline and Solid, drawn at 20 px and fitted to 16. */
export function AudioLinesIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
