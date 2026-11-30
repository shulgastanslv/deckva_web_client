import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.10 10 L16.89 10"/><circle cx="10" cy="4.96" r="1.43" fill="currentColor" stroke="none"/><circle cx="10" cy="15.03" r="1.43" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M2.48 8.25 L13.51 8.25"/><circle cx="8" cy="4.21" r="1.14" fill="currentColor" stroke="none"/><circle cx="8" cy="12.28" r="1.14" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Divide (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function DivideIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
