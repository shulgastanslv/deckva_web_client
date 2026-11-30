import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M17 3.64 L17 9.36 A3.64 3.64 0 0 1 13.36 13 L4.86 13 M8.16 8.84 L5.47 11.52 C4.65 12.34 4.65 13.65 5.47 14.47 L8.16 17.16"/>';
const o16 = '<path d="M13.25 2.76 L13.25 7.33 A2.91 2.91 0 0 1 10.33 10.25 L3.53 10.25 M6.17 6.92 L4.02 9.07 C3.37 9.72 3.37 10.77 4.02 11.42 L6.17 13.57"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Corner down left (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CornerDownLeftIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
