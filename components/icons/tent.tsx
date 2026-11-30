import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3 17 L11.25 3.25 M17 17 L8.75 3.25 M2 17 L18 17 M13 17 L11.14 13.75 C10.64 12.87 9.36 12.87 8.85 13.75 L7 17"/>';
const o16 = '<path d="M2.4 13.25 L9 2.25 M13.6 13.25 L7 2.25 M1.6 13.25 L14.4 13.25 M10.4 13.25 L8.91 10.65 C8.51 9.94 7.48 9.94 7.08 10.65 L5.6 13.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Tent (Nature). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TentIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
