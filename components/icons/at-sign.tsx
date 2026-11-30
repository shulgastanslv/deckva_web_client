import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="9.68" cy="10" r="3.31"/><path d="M13 6.68 L13 11.65 A2.48 2.48 0 0 0 18 11.65 L18 10 A8.00 8.00 0 1 0 14.47 16.45"/>';
const o16 = '<circle cx="8.10" cy="8" r="2.64"/><path d="M10.75 5.35 L10.75 9.32 A1.98 1.98 0 0 0 14.25 9.32 L14.25 8 A6.40 6.40 0 1 0 11.77 13.16"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** At sign (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function AtSignIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
