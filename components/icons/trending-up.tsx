import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.34 14.64 L5.94 11.03 C6.78 10.19 8.15 10.19 8.99 11.03 L9.45 11.49 C10.29 12.33 11.66 12.33 12.50 11.49 L17.36 6.63 M13.14 6 L15.84 6 C17.03 6 18 6.96 18 8.16 L18 10.86"/>';
const o16 = '<path d="M1.72 11.66 L4.60 8.78 C5.27 8.10 6.37 8.10 7.04 8.78 L7.41 9.14 C8.08 9.81 9.18 9.81 9.85 9.14 L13.74 5.25 M10.36 4.75 L12.52 4.75 C13.47 4.75 14.25 5.52 14.25 6.47 L14.25 8.63"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Trending up (Data). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TrendingUpIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
