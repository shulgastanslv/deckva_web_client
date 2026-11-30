import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2.46 7 L12.34 7 A2.6 2.6 0 1 0 9.74 4.4 M2.46 11 L15.72 11 A2.6 2.6 0 1 1 13.12 13.14 M5.32 14 L9.22 14"/>';
const o16 = '<path d="M1.96 5.75 L9.87 5.75 A2.08 2.08 0 1 0 7.79 3.67 M1.96 8.75 L12.57 8.75 A2.08 2.08 0 1 1 10.49 10.89 M4.25 11.75 L7.37 11.75"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Wind (Nature). Outline and Solid, drawn at 20 px and fitted to 16. */
export function WindIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
