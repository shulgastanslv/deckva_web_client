import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 13.88 L10 3.56 M5.58 7.12 L8.52 4.17 C9.34 3.35 10.65 3.35 11.47 4.17 L14.42 7.12 M4.28 17 L15.72 17"/>';
const o16 = '<path d="M8.25 11.25 L8.25 2.99 M4.71 5.84 L7.07 3.48 C7.72 2.83 8.77 2.83 9.42 3.48 L11.78 5.84 M3.67 13.75 L12.82 13.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow up from line (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowUpFromLineIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
