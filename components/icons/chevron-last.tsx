import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.12 5.06 L8.58 8.52 C9.40 9.34 9.40 10.65 8.58 11.47 L5.12 14.94 M15 4.8 L15 15.2"/>';
const o16 = '<path d="M3.84 4.04 L6.62 6.82 C7.27 7.47 7.27 8.52 6.62 9.17 L3.84 11.95 M11.75 3.84 L11.75 12.16"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Chevron last (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ChevronLastIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
