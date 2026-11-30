import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.34 5.36 L5.94 8.96 C6.78 9.80 8.15 9.80 8.99 8.96 L9.45 8.50 C10.29 7.66 11.66 7.66 12.50 8.50 L17.36 13.36 M13.14 14 L15.84 14 C17.03 14 18 13.03 18 11.84 L18 9.14"/>';
const o16 = '<path d="M1.72 4.33 L4.60 7.22 C5.27 7.89 6.37 7.89 7.04 7.22 L7.41 6.85 C8.08 6.18 9.18 6.18 9.85 6.85 L13.74 10.74 M10.36 11.25 L12.52 11.25 C13.47 11.25 14.25 10.47 14.25 9.52 L14.25 7.36"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Trending down (Data). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TrendingDownIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
