import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M9.98 5 L16.22 5 M9.98 10 L16.22 10 M9.98 15 L16.22 15 M2.18 4.48 L3.18 3.76 C3.52 3.52 4 3.76 4 4.18 L4 8 M2.18 8 L5.82 8 M2.18 12.75 A1.82 1.82 0 0 1 5.82 12.75 C5.82 14.25 2.18 14.75 2.18 17 L5.82 17"/>';
const o16 = '<path d="M8.03 3.75 L13.02 3.75 M8.03 7.75 L13.02 7.75 M8.03 11.75 L13.02 11.75 M1.79 3.33 L2.59 2.76 C2.86 2.56 3.25 2.76 3.25 3.09 L3.25 6.75 M1.79 6.75 L4.70 6.75 M1.79 9.95 A1.45 1.45 0 0 1 4.70 9.95 C4.70 11.15 1.79 11.55 1.79 13.25 L4.70 13.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** List ordered (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ListOrderedIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
