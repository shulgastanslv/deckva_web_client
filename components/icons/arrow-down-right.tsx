import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.33 5.33 L13.62 13.62 M6.86 14 L12.72 14 C13.42 14 14 13.42 14 12.72 L14 6.86"/>';
const o16 = '<path d="M4.32 4.32 L10.95 10.95 M5.54 11.25 L10.23 11.25 C10.79 11.25 11.25 10.79 11.25 10.23 L11.25 5.54"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow down right (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowDownRightIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
