import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.33 14.66 L13.62 6.37 M6.86 6 L12.72 6 C13.42 6 14 6.57 14 7.27 L14 13.13"/>';
const o16 = '<path d="M4.32 11.67 L10.95 5.04 M5.54 4.75 L10.23 4.75 C10.79 4.75 11.25 5.20 11.25 5.76 L11.25 10.45"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow up right (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowUpRightIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
