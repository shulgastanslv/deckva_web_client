import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3 3.64 L3 9.36 A3.64 3.64 0 0 0 6.64 13 L15.13 13 M11.84 8.84 L14.52 11.52 C15.34 12.34 15.34 13.65 14.52 14.47 L11.84 17.16"/>';
const o16 = '<path d="M2.75 2.76 L2.75 7.33 A2.91 2.91 0 0 0 5.66 10.25 L12.46 10.25 M9.82 6.92 L11.97 9.07 C12.62 9.72 12.62 10.77 11.97 11.42 L9.82 13.57"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Corner down right (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CornerDownRightIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
