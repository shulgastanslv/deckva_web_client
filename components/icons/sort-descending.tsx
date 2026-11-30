import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5 3.7 L5 15.54 M2.14 13.5 L3.71 15.01 C4.42 15.72 5.57 15.72 6.28 15.01 L7.86 13.5 M10.72 5 L17.48 5 M10.72 10 L15.4 10 M10.72 15 L13.32 15"/>';
const o16 = '<path d="M4.25 2.71 L4.25 12.68 M1.96 11.05 L3.22 12.26 C3.78 12.82 4.71 12.82 5.28 12.26 L6.53 11.05 M8.82 3.75 L14.23 3.75 M8.82 8.25 L12.57 8.25 M8.82 12.25 L10.90 12.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Sort descending (Arrows). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SortDescendingIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
