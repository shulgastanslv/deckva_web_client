import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M18 10 A8 8 0 1 1 10 2 M14.13 10 A4.13 4.13 0 1 1 10 5.86 M10 10 L16.06 3.93"/><circle cx="5.86" cy="13.31" r="1.21" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M14.4 8 A6.4 6.4 0 1 1 8 1.6 M11.31 8 A3.31 3.31 0 1 1 8 4.69 M8 8 L12.85 3.14"/><circle cx="4.69" cy="10.64" r="1" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Radar (Data). Outline and Solid, drawn at 20 px and fitted to 16. */
export function RadarIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
