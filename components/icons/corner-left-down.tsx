import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M17.26 3 L10.99 3 A3.99 3.99 0 0 0 7 6.99 L7 16.30 M2.44 12.69 L5.38 15.63 C6.27 16.52 7.72 16.52 8.61 15.63 L11.56 12.69"/>';
const o16 = '<path d="M13.95 2.25 L8.94 2.25 A3.19 3.19 0 0 0 5.75 5.44 L5.75 12.89 M2.10 10.00 L4.46 12.36 C5.17 13.07 6.32 13.07 7.04 12.36 L9.39 10.00"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Corner left down (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CornerLeftDownIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
