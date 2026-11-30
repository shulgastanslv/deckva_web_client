import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 2 L2 14.69 A3.31 3.31 0 0 0 5.31 18 L18 18 M6.13 13.58 C6.57 11.76 7.51 7.24 9.72 7.24 C11.65 7.24 11.65 10 13.58 10 C15.79 10 17.44 5.58 18 3.65"/>';
const o16 = '<path d="M1.75 1.45 L1.75 11.60 A2.64 2.64 0 0 0 4.39 14.25 L14.55 14.25 M5.06 10.71 C5.41 9.26 6.16 5.64 7.92 5.64 C9.47 5.64 9.47 7.85 11.01 7.85 C12.78 7.85 14.10 4.31 14.55 2.77"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Chart spline (Data). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ChartSplineIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
