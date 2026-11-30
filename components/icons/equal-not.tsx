import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.28 7 L15.72 7 M4.28 13 L15.72 13 M13.64 2.84 L6.36 17.16"/>';
const o16 = '<path d="M3.42 5.75 L12.57 5.75 M3.42 10.25 L12.57 10.25 M10.91 2.42 L5.08 13.57"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Equal not (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function EqualNotIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
