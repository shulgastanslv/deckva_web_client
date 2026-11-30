import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M17.56 10 L8.02 10 M11.58 5.58 L8.63 8.52 C7.81 9.34 7.81 10.65 8.63 11.47 L11.58 14.42 M3 4.28 L3 15.72"/>';
const o16 = '<path d="M13.89 8.25 L6.26 8.25 M9.11 4.71 L6.75 7.07 C6.10 7.72 6.10 8.77 6.75 9.42 L9.11 11.78 M2.25 3.67 L2.25 12.82"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow left to line (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowLeftToLineIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
