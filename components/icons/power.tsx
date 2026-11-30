import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 1.86 L10 9.21 M14.55 5.36 A7.08 7.08 0 1 1 5.44 5.36"/>';
const o16 = '<path d="M8.25 1.49 L8.25 7.37 M11.89 4.29 A5.66 5.66 0 1 1 4.60 4.29"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Power (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PowerIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
