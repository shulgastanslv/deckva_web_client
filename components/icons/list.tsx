import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.4 5 L16.76 5 M7.4 10 L16.76 10 M7.4 15 L16.76 15"/><circle cx="3.76" cy="5" r="1.19" fill="currentColor" stroke="none"/><circle cx="3.76" cy="10" r="1.19" fill="currentColor" stroke="none"/><circle cx="3.76" cy="15" r="1.19" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M5.92 3.75 L13.40 3.75 M5.92 8.25 L13.40 8.25 M5.92 12.25 L13.40 12.25"/><circle cx="3.00" cy="3.75" r="1" fill="currentColor" stroke="none"/><circle cx="3.00" cy="8.25" r="1" fill="currentColor" stroke="none"/><circle cx="3.00" cy="12.25" r="1" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** List (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ListIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
