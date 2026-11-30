import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.28 7 L15.72 7 M4.28 13 L15.72 13"/>';
const o16 = '<path d="M3.42 5.75 L12.57 5.75 M3.42 10.25 L12.57 10.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Equal (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function EqualIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
