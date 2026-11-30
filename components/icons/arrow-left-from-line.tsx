import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M13.88 10 L3.56 10 M7.12 5.58 L4.17 8.52 C3.35 9.34 3.35 10.65 4.17 11.47 L7.12 14.42 M17 4.28 L17 15.72"/>';
const o16 = '<path d="M11.25 8.25 L2.99 8.25 M5.84 4.71 L3.48 7.07 C2.83 7.72 2.83 8.77 3.48 9.42 L5.84 11.78 M13.75 3.67 L13.75 12.82"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow left from line (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowLeftFromLineIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
