import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3 16.36 L3 10.64 A3.64 3.64 0 0 1 6.64 7 L15.13 7 M11.84 11.16 L14.52 8.47 C15.34 7.65 15.34 6.34 14.52 5.52 L11.84 2.84"/>';
const o16 = '<path d="M2.75 13.23 L2.75 8.66 A2.91 2.91 0 0 1 5.66 5.75 L12.46 5.75 M9.82 9.07 L11.97 6.92 C12.62 6.27 12.62 5.22 11.97 4.57 L9.82 2.42"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Corner up right (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CornerUpRightIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
