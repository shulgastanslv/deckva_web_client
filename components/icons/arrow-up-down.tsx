import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7 16.76 L7 4.10 M3.36 6.88 L5.52 4.71 C6.34 3.89 7.63 3.89 8.41 4.71 L10.5 6.88 M13 3.24 L13 15.89 M9.5 13.12 L11.58 15.28 C12.36 16.10 13.65 16.10 14.47 15.28 L16.64 13.12"/>';
const o16 = '<path d="M5.75 13.40 L5.75 3.28 M2.83 5.50 L4.57 3.76 C5.22 3.11 6.22 3.11 6.81 3.76 L8.37 5.50 M10.25 2.59 L10.25 12.71 M7.62 10.49 L9.19 12.23 C9.77 12.88 10.77 12.88 11.42 12.23 L13.16 10.49"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow up down (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowUpDownIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
