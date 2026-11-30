import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.28 13 L6.22 8.98 C6.99 8.20 8.23 8.20 9.00 8.98 L9.31 9.30 C10.08 10.08 11.32 10.08 12.09 9.30 L17.72 3.56 M14.07 3 L16.38 3 C17.43 3 18.5 3.86 18.5 4.92 L18.5 7.28 M10.70 9.88 L17.48 16.47 M14.07 17 L16.23 17 C17.20 17 18 16.19 18 15.2 L18 13"/>';
const o16 = '<path d="M1.67 10.60 L4.83 7.45 C5.44 6.83 6.43 6.83 7.05 7.45 L7.3 7.7 C7.91 8.31 8.90 8.31 9.52 7.7 L14.03 3.19 M11.10 2.75 L12.95 2.75 C13.79 2.75 14.75 3.42 14.75 4.26 L14.75 6.11 M8.41 8.16 L13.83 13.33 M11.10 13.75 L12.83 13.75 C13.61 13.75 14.25 13.11 14.25 12.33 L14.25 10.60"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Trending up down (Data). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TrendingUpDownIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
