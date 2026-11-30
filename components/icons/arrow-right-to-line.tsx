import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.44 10 L11.97 10 M8.42 5.58 L11.36 8.52 C12.18 9.34 12.18 10.65 11.36 11.47 L8.42 14.42 M17 4.28 L17 15.72"/>';
const o16 = '<path d="M2.10 8.25 L9.73 8.25 M6.88 4.71 L9.24 7.07 C9.89 7.72 9.89 8.77 9.24 9.42 L6.88 11.78 M13.75 3.67 L13.75 12.82"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow right to line (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowRightToLineIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
