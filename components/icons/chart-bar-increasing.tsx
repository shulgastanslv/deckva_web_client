import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 2.24 L2 15 A3.31 3.31 0 0 0 5.31 18 L18 18 M5.86 5 L9.72 5 M5.86 9 L13.58 9 M5.86 14 L17.44 14"/>';
const o16 = '<path d="M1.75 1.54 L1.75 11.62 A2.64 2.64 0 0 0 4.39 14.25 L14.55 14.25 M4.84 3.75 L7.92 3.75 M4.84 7.25 L11.01 7.25 M4.84 10.75 L14.10 10.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Chart bar increasing (Data). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ChartBarIncreasingIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
