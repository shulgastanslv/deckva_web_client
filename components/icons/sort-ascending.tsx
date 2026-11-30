import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5 16.3 L5 4.45 M2.14 6.5 L3.71 4.98 C4.42 4.27 5.57 4.27 6.28 4.98 L7.86 6.5 M10.72 5 L13.32 5 M10.72 10 L15.4 10 M10.72 15 L17.48 15"/>';
const o16 = '<path d="M4.25 13.29 L4.25 3.31 M1.96 5.1 L3.22 3.74 C3.78 3.17 4.71 3.17 5.28 3.74 L6.53 5.1 M8.82 3.75 L10.90 3.75 M8.82 8.25 L12.57 8.25 M8.82 12.25 L14.23 12.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Sort ascending (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SortAscendingIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
