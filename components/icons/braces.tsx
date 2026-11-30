import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.75 2 L6.2 2 A2.16 2.16 0 0 0 4 4.28 L4 7.71 A2.16 2.16 0 0 1 1.84 10 A2.16 2.16 0 0 1 4 12.28 L4 15.71 A2.16 2.16 0 0 0 6.2 18 L6.75 18 M12.25 2 L12.8 2 A2.16 2.16 0 0 1 15 4.28 L15 7.71 A2.16 2.16 0 0 0 17.16 10 A2.16 2.16 0 0 0 15 12.28 L15 15.71 A2.16 2.16 0 0 1 12.8 18 L12.25 18"/>';
const o16 = '<path d="M5.5 1.75 L5.05 1.75 A1.72 1.72 0 0 0 3.25 3.53 L3.25 6.21 A1.72 1.72 0 0 1 1.52 8 A1.72 1.72 0 0 1 3.25 9.78 L3.25 12.46 A1.72 1.72 0 0 0 5.05 14.25 L5.5 14.25 M10 1.75 L10.45 1.75 A1.72 1.72 0 0 1 12.25 3.53 L12.25 6.21 A1.72 1.72 0 0 0 13.97 8 A1.72 1.72 0 0 0 12.25 9.78 L12.25 12.46 A1.72 1.72 0 0 1 10.45 14.25 L10 14.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Braces (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BracesIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
