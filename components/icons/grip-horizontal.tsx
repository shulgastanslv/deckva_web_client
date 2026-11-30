import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="4.64" cy="7.45" r="1.63" fill="currentColor" stroke="none"/><circle cx="9.74" cy="7.45" r="1.63" fill="currentColor" stroke="none"/><circle cx="14.84" cy="7.45" r="1.63" fill="currentColor" stroke="none"/><circle cx="4.64" cy="12.55" r="1.63" fill="currentColor" stroke="none"/><circle cx="9.74" cy="12.55" r="1.63" fill="currentColor" stroke="none"/><circle cx="14.84" cy="12.55" r="1.63" fill="currentColor" stroke="none"/>';
const o16 = '<circle cx="3.71" cy="5.96" r="1.30" fill="currentColor" stroke="none"/><circle cx="7.79" cy="5.96" r="1.30" fill="currentColor" stroke="none"/><circle cx="11.87" cy="5.96" r="1.30" fill="currentColor" stroke="none"/><circle cx="3.71" cy="10.04" r="1.30" fill="currentColor" stroke="none"/><circle cx="7.79" cy="10.04" r="1.30" fill="currentColor" stroke="none"/><circle cx="11.87" cy="10.04" r="1.30" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Grip horizontal (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GripHorizontalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
