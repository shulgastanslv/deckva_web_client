import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M17.26 17 L10.99 17 A3.99 3.99 0 0 1 7 13.01 L7 3.69 M2.44 7.31 L5.38 4.36 C6.27 3.47 7.72 3.47 8.61 4.36 L11.56 7.31"/>';
const o16 = '<path d="M13.95 13.75 L8.94 13.75 A3.19 3.19 0 0 1 5.75 10.55 L5.75 3.10 M2.10 5.99 L4.46 3.64 C5.17 2.92 6.32 2.92 7.04 3.64 L9.39 5.99"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Corner left up (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CornerLeftUpIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
