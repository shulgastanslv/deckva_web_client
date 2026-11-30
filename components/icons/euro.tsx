import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M16.27 4.29 A7.12 7.12 0 1 0 16.27 15.70 M2.30 8 L11.71 8 M2.30 12 L10.57 12"/>';
const o16 = '<path d="M13.01 3.78 A5.7 5.7 0 1 0 13.01 12.21 M1.84 6.75 L9.36 6.75 M1.84 9.25 L8.45 9.25"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Euro (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function EuroIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
