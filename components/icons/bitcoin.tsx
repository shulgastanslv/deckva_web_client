import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.86 3 L11 3 A3.33 3.33 0 0 1 11 10 L7 10 M7 10 L12.06 10 A3.33 3.33 0 0 1 12.06 17 L4.86 17 M7 3 L7 17 M9 1.66 L9 3 M11 1.66 L11 3 M9 17 L9 18.33 M11 17 L11 18.33"/>';
const o16 = '<path d="M3.54 2.75 L9.25 2.75 A2.66 2.66 0 0 1 9.25 8.25 L5.25 8.25 M5.25 8.25 L10.10 8.25 A2.66 2.66 0 0 1 10.10 13.25 L3.54 13.25 M5.25 2.75 L5.25 13.25 M6.75 1.68 L6.75 2.75 M9.25 1.68 L9.25 2.75 M6.75 13.25 L6.75 14.31 M9.25 13.25 L9.25 14.31"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Bitcoin (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BitcoinIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
