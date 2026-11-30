import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.98 4.74 L4.12 5.94 C4.64 6.49 5.47 6.49 5.99 5.94 L7.14 4.74 M2.98 15.26 L4.12 14.05 C4.64 13.50 5.47 13.50 5.99 14.05 L7.14 15.26 M10.52 5 L17.28 5 M10.52 10 L17.28 10 M10.52 15 L17.28 15"/>';
const o16 = '<path d="M2.38 4.04 L3.29 5.00 C3.71 5.44 4.38 5.44 4.79 5.00 L5.71 4.04 M2.38 11.95 L3.29 11.08 C3.71 10.70 4.38 10.70 4.79 11.08 L5.71 11.95 M8.41 4.25 L13.82 4.25 M8.41 8.25 L13.82 8.25 M8.41 11.75 L13.82 11.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** List collapse (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ListCollapseIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
