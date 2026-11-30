import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.11 6.19 L9.74 14.86 M9.74 6.19 L3.11 14.86 M13.31 5.17 A1.68 1.68 0 0 1 16.68 5.17 C16.68 6.80 13.31 7.26 13.31 9 L16.88 9"/>';
const o16 = '<path d="M2.49 5.00 L7.79 11.94 M7.79 5.00 L2.49 11.94 M10.65 4.19 A1.34 1.34 0 0 1 13.34 4.19 C13.34 5.49 10.65 5.86 10.65 7.25 L13.50 7.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Superscript (Text). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SuperscriptIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
