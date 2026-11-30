import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 2 L2 14.69 A3.31 3.31 0 0 0 5.33 18 L17.65 18 M7 14.13 L7 3.65 M12 14.13 L12 7.24 M16 14.13 L16 10.82"/>';
const o16 = '<path d="M1.75 1.45 L1.75 11.60 A2.64 2.64 0 0 0 4.41 14.25 L14.57 14.25 M5.75 11.16 L5.75 2.77 M9.25 11.16 L9.25 5.64 M13.25 11.16 L13.25 8.51"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Chart column decreasing (Data). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ChartColumnDecreasingIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
