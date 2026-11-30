import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 16.11 L10 4.73 M4.39 9.49 L8.55 5.32 C9.35 4.53 10.64 4.53 11.44 5.32 L15.60 9.49"/>';
const o16 = '<path d="M8.25 12.89 L8.25 3.78 M3.76 7.59 L7.09 4.26 C7.73 3.62 8.76 3.62 9.40 4.26 L12.73 7.59"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Arrow up (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ArrowUpIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
