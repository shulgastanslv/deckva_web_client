import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.10 7 L16.01 7 M13.18 3.28 L15.39 5.5 C16.22 6.32 16.22 7.63 15.39 8.41 L13.18 10.5 M16.89 13 L3.98 13 M6.81 9.5 L4.60 11.58 C3.77 12.36 3.77 13.67 4.60 14.5 L6.81 16.71"/>';
const o16 = '<path d="M2.48 5.25 L12.81 5.25 M10.54 2.27 L12.31 4.05 C12.98 4.71 12.98 5.83 12.31 6.54 L10.54 8.45 M13.51 10.75 L3.18 10.75 M5.45 7.54 L3.68 9.45 C3.02 10.17 3.02 11.28 3.68 11.95 L5.45 13.72"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow left right (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowLeftRightIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
