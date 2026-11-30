import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M14.66 5.33 L6.37 13.62 M13.13 14 L7.27 14 C6.57 14 6 13.42 6 12.72 L6 6.86"/>';
const o16 = '<path d="M11.67 4.32 L5.04 10.95 M10.45 11.25 L5.76 11.25 C5.20 11.25 4.75 10.79 4.75 10.23 L4.75 5.54"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow down left (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowDownLeftIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
