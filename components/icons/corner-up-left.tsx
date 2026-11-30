import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M17 16.36 L17 10.64 A3.64 3.64 0 0 0 13.36 7 L4.86 7 M8.16 11.16 L5.47 8.47 C4.65 7.65 4.65 6.34 5.47 5.52 L8.16 2.84"/>';
const o16 = '<path d="M13.25 13.23 L13.25 8.66 A2.91 2.91 0 0 0 10.33 5.75 L3.53 5.75 M6.17 9.07 L4.02 6.92 C3.37 6.27 3.37 5.22 4.02 4.57 L6.17 2.42"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Corner up left (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CornerUpLeftIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
