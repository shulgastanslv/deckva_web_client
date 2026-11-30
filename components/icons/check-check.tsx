import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M1.68 10.52 L3.58 12.42 C4.40 13.24 5.71 13.24 6.53 12.42 L11.82 7.14 M10.78 12.6 L11.49 13.31 C11.81 13.63 12.34 13.63 12.66 13.31 L18.84 7.14"/>';
const o16 = '<path d="M1.34 8.41 L2.87 9.94 C3.52 10.59 4.57 10.59 5.22 9.94 L9.45 5.71 M8.62 10.08 L9.19 10.65 C9.45 10.91 9.87 10.91 10.13 10.65 L15.07 5.71"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Check check (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CheckCheckIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
