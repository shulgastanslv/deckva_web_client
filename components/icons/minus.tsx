import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.76 10 L16.24 10"/>';
const o16 = '<path d="M3.00 8.25 L12.99 8.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Minus (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MinusIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
