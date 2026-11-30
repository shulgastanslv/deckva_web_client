import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3 18.26 L3 15.41 M7 18.26 L7 12.85 M13 18.26 L13 14.27 M17 18.26 L17 9.71 M2.43 11.14 L6.03 7.78 C6.62 7.22 7.60 7.13 8.53 7.56 L10.79 8.58 C11.89 9.07 13.17 8.86 13.74 8.06 L17.57 2.87"/>';
const o16 = '<path d="M2.25 14.61 L2.25 12.33 M5.75 14.61 L5.75 10.28 M10.25 14.61 L10.25 11.42 M13.75 14.61 L13.75 7.77 M1.79 8.91 L4.90 6.22 C5.42 5.78 6.20 5.71 6.90 6.04 L8.59 6.86 C9.41 7.26 10.4 7.09 10.90 6.45 L14.20 2.3"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Chart no axes combined (Data). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ChartNoAxesCombinedIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
