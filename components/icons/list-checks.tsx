import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.46 5.74 L3.46 6.71 C3.91 7.14 4.64 7.14 5.1 6.71 L7.4 4.44 M2.46 13.75 L3.46 14.74 C3.91 15.19 4.64 15.19 5.1 14.74 L7.4 12.5 M10.52 6 L17.54 6 M10.52 14 L17.54 14"/>';
const o16 = '<path d="M1.96 4.54 L2.76 5.32 C3.13 5.68 3.71 5.68 4.08 5.32 L5.92 3.50 M1.96 11.04 L2.76 11.84 C3.13 12.20 3.71 12.20 4.08 11.84 L5.92 10.03 M8.41 4.75 L14.03 4.75 M8.41 11.25 L14.03 11.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** List checks (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ListChecksIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
