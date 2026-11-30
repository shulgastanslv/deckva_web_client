import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="4" cy="4" r="1.45" fill="currentColor" stroke="none"/><path d="M4 7.27 L4 12.5 A2.86 2.86 0 0 0 6.86 15 L8.16 15 M4 7.27 A2.6 2.6 0 0 0 6.6 10 L8.16 10 M7.9 4 L17.52 4 M11.28 10 L17.52 10 M11.28 15 L17.52 15"/>';
const o16 = '<circle cx="2.75" cy="3.25" r="1.16" fill="currentColor" stroke="none"/><path d="M2.75 5.70 L2.75 10 A2.28 2.28 0 0 0 5.03 12.25 L6.07 12.25 M2.75 5.70 A2.08 2.08 0 0 0 4.83 7.75 L6.07 7.75 M5.87 3.25 L13.56 3.25 M8.57 7.75 L13.56 7.75 M8.57 12.25 L13.56 12.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** List tree (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ListTreeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
