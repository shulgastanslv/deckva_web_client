import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<circle cx="7.45" cy="4.64" r="1.63" fill="currentColor" stroke="none"/><circle cx="12.55" cy="4.64" r="1.63" fill="currentColor" stroke="none"/><circle cx="7.45" cy="9.74" r="1.63" fill="currentColor" stroke="none"/><circle cx="12.55" cy="9.74" r="1.63" fill="currentColor" stroke="none"/><circle cx="7.45" cy="14.84" r="1.63" fill="currentColor" stroke="none"/><circle cx="12.55" cy="14.84" r="1.63" fill="currentColor" stroke="none"/>';
const o16 = '<circle cx="5.96" cy="3.71" r="1.30" fill="currentColor" stroke="none"/><circle cx="10.04" cy="3.71" r="1.30" fill="currentColor" stroke="none"/><circle cx="5.96" cy="7.79" r="1.30" fill="currentColor" stroke="none"/><circle cx="10.04" cy="7.79" r="1.30" fill="currentColor" stroke="none"/><circle cx="5.96" cy="11.87" r="1.30" fill="currentColor" stroke="none"/><circle cx="10.04" cy="11.87" r="1.30" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Grip (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GripIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
