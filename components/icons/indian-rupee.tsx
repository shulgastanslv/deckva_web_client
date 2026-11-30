import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.03 2 L16.06 2 M5.03 7 L16.06 7 M5.03 11 L7.79 11 C13.86 11 13.86 2 7.79 2 M5.03 11 L13.03 18.17"/>';
const o16 = '<path d="M4.02 1.75 L12.85 1.75 M4.02 5.25 L12.85 5.25 M4.02 8.75 L6.23 8.75 C11.09 8.75 11.09 1.75 6.23 1.75 M4.02 8.75 L10.42 14.48"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Indian rupee (Commerce). Outline and Solid, drawn at 20 px and fitted to 16. */
export function IndianRupeeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
