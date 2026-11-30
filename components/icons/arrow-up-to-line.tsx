import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 17.56 L10 8.02 M5.58 11.58 L8.52 8.63 C9.34 7.81 10.65 7.81 11.47 8.63 L14.42 11.58 M4.28 3 L15.72 3"/>';
const o16 = '<path d="M8.25 13.89 L8.25 6.26 M4.71 9.11 L7.07 6.75 C7.72 6.10 8.77 6.10 9.42 6.75 L11.78 9.11 M3.67 2.25 L12.82 2.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow up to line (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowUpToLineIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
