import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 3.88 L10 15.27 M4.39 10.51 L8.55 14.67 C9.35 15.46 10.64 15.46 11.44 14.67 L15.60 10.51"/>';
const o16 = '<path d="M8.25 3.10 L8.25 12.21 M3.76 8.40 L7.09 11.73 C7.73 12.37 8.76 12.37 9.40 11.73 L12.73 8.40"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow down (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowDownIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
