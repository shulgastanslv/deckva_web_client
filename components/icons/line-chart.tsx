import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 2.92 L2 14.88 A3.12 3.12 0 0 0 5.12 18 L17.08 18 M5.9 13.32 L7.99 10.87 C8.55 10.22 9.54 10.15 10.19 10.73 L10.45 10.96 C11.09 11.54 12.08 11.47 12.63 10.82 L16.04 6.82"/>';
const o16 = '<path d="M1.75 2.18 L1.75 11.75 A2.49 2.49 0 0 0 4.24 14.25 L13.81 14.25 M4.87 10.50 L6.54 8.55 C6.99 8.02 7.78 7.97 8.30 8.43 L8.51 8.62 C9.02 9.08 9.81 9.03 10.26 8.50 L12.98 5.30"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Line chart (Data). Outline and Solid, drawn at 20 px and fitted to 16. */
export function LineChartIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
