import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 15.06 A8 8 0 0 1 18 15.06 M4.93 15.06 A5.06 5.06 0 0 1 15.06 15.06 M7.86 15.06 A2.13 2.13 0 0 1 12.13 15.06"/>';
const o16 = '<path d="M1.6 12.05 A6.4 6.4 0 0 1 14.4 12.05 M3.94 12.05 A4.05 4.05 0 0 1 12.05 12.05 M6.29 12.05 A1.70 1.70 0 0 1 9.70 12.05"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Rainbow (Nature). Outline and Solid, drawn at 20 px and fitted to 16. */
export function RainbowIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
