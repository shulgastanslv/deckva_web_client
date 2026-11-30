import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="3.4" cy="9.72" r="1.76" fill="currentColor" stroke="none"/><circle cx="10" cy="9.72" r="1.76" fill="currentColor" stroke="none"/><circle cx="16.6" cy="9.72" r="1.76" fill="currentColor" stroke="none"/>';
const o16 = '<circle cx="2.72" cy="7.78" r="1.40" fill="currentColor" stroke="none"/><circle cx="8" cy="7.78" r="1.40" fill="currentColor" stroke="none"/><circle cx="13.28" cy="7.78" r="1.40" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** More (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MoreIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
