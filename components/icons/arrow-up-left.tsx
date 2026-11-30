import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M14.66 14.66 L6.37 6.37 M6 13.13 L6 7.27 C6 6.57 6.57 6 7.27 6 L13.13 6"/>';
const o16 = '<path d="M11.67 11.67 L5.04 5.04 M4.75 10.45 L4.75 5.76 C4.75 5.20 5.20 4.75 5.76 4.75 L10.45 4.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow up left (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowUpLeftIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
