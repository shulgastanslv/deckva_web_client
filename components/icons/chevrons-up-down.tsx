import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.36 7.14 L8.52 4.97 C9.34 4.15 10.65 4.15 11.47 4.97 L13.64 7.14 M6.36 12.34 L8.52 14.50 C9.34 15.32 10.65 15.32 11.47 14.50 L13.64 12.34"/>';
const o16 = '<path d="M5.08 5.71 L6.82 3.97 C7.47 3.32 8.52 3.32 9.17 3.97 L10.91 5.71 M5.08 9.87 L6.82 11.60 C7.47 12.25 8.52 12.25 9.17 11.60 L10.91 9.87"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Chevrons up down (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ChevronsUpDownIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
