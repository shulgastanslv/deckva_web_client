import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M18 10 A7.98 7.98 0 0 0 10 2.44 A8.66 8.66 0 0 0 4 5.00 L2.60 6.39 M2 2.44 L2 4.94 C2 6.08 2.92 7 4.05 7 L6.57 7 M2 10 A7.98 7.98 0 0 0 10 17.56 A8.66 8.66 0 0 0 16 14.99 L17.39 13.60 M13.42 13 L15.94 13 C17.07 13 18 13.91 18 15.05 L18 17.56"/>';
const o16 = '<path d="M14.25 8 A6.38 6.38 0 0 0 8 1.60 A6.93 6.93 0 0 0 3.31 3.65 L2.22 4.76 M1.75 1.60 L1.75 3.60 C1.75 4.51 2.47 5.25 3.35 5.25 L5.32 5.25 M1.75 8 A6.38 6.38 0 0 0 8 14.39 A6.93 6.93 0 0 0 12.68 12.34 L13.77 11.23 M10.67 10.75 L12.64 10.75 C13.53 10.75 14.25 11.48 14.25 12.39 L14.25 14.39"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Refresh ccw (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function RefreshCcwIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
