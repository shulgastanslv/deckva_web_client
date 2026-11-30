import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.76 7 L16.76 7 M3.24 13 L16.24 13 M8.18 2.84 L6.88 17.16 M13.12 2.84 L11.82 17.16"/>';
const o16 = '<path d="M3.00 5.75 L13.40 5.75 M2.59 10.25 L12.99 10.25 M6.54 2.42 L5.50 13.57 M10.49 2.42 L9.45 13.57"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Hash (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function HashIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
