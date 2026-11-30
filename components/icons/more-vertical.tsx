import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="9.72" cy="3.67" r="1.76" fill="currentColor" stroke="none"/><circle cx="9.72" cy="10.27" r="1.76" fill="currentColor" stroke="none"/><circle cx="9.72" cy="16.87" r="1.76" fill="currentColor" stroke="none"/>';
const o16 = '<circle cx="7.78" cy="2.94" r="1.40" fill="currentColor" stroke="none"/><circle cx="7.78" cy="8.22" r="1.40" fill="currentColor" stroke="none"/><circle cx="7.78" cy="13.5" r="1.40" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** More vertical (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MoreVerticalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
