import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 2.44 L10 11.97 M5.58 8.42 L8.52 11.36 C9.34 12.18 10.65 12.18 11.47 11.36 L14.42 8.42 M4.28 17 L15.72 17"/>';
const o16 = '<path d="M8.25 2.10 L8.25 9.73 M4.71 6.88 L7.07 9.24 C7.72 9.89 8.77 9.89 9.42 9.24 L11.78 6.88 M3.67 13.75 L12.82 13.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow down to line (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowDownToLineIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
