import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.92 11.02 L8.91 14.01 C9.51 14.61 10.48 14.61 11.08 14.01 L14.08 11.02 M5.92 4.9 L8.91 7.89 C9.51 8.49 10.48 8.49 11.08 7.89 L14.08 4.9"/>';
const o16 = '<path d="M4.73 8.81 L7.13 11.21 C7.61 11.69 8.38 11.69 8.86 11.21 L11.26 8.81 M4.73 3.92 L7.13 6.31 C7.61 6.79 8.38 6.79 8.86 6.31 L11.26 3.92"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Chevrons down (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ChevronsDownIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
