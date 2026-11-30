import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.5 10.52 L6.18 13.20 C7.00 14.02 8.31 14.02 9.13 13.20 L16.5 5.84"/>';
const o16 = '<path d="M2.8 8.41 L4.95 10.56 C5.60 11.21 6.65 11.21 7.30 10.56 L13.2 4.67"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Check (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CheckIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
