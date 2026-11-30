import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="5.44" cy="12.56" r="3.24" fill="currentColor" stroke="none"/><circle cx="14.56" cy="12.56" r="3.24" fill="currentColor" stroke="none"/><path d="M2.30 12.56 C2.30 8.17 4.3 5.32 8.00 4.3 M11.42 12.56 C11.42 8.17 13.42 5.32 17.12 4.3"/>';
const o16 = '<circle cx="4.35" cy="10.05" r="2.59" fill="currentColor" stroke="none"/><circle cx="11.64" cy="10.05" r="2.59" fill="currentColor" stroke="none"/><path d="M1.84 10.05 C1.84 6.54 3.44 4.26 6.40 3.44 M9.14 10.05 C9.14 6.54 10.73 4.26 13.7 3.44"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Quote (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function QuoteIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
