import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 6.12 L10 16.43 M5.58 12.88 L8.52 15.82 C9.34 16.64 10.65 16.64 11.47 15.82 L14.42 12.88 M4.28 3 L15.72 3"/>';
const o16 = '<path d="M8.25 4.74 L8.25 13.00 M4.71 10.15 L7.07 12.51 C7.72 13.16 8.77 13.16 9.42 12.51 L11.78 10.15 M3.67 2.25 L12.82 2.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow down from line (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowDownFromLineIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
