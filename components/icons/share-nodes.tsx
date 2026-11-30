import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M14.64 4.32 L7.36 8.77 C6.44 9.33 6.44 10.66 7.36 11.23 L14.64 15.67"/><circle cx="14.64" cy="4.32" r="2.32" fill="currentColor" stroke="none"/><circle cx="5.35" cy="10" r="2.32" fill="currentColor" stroke="none"/><circle cx="14.64" cy="15.67" r="2.32" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M11.71 3.45 L5.89 7.01 C5.15 7.46 5.15 8.53 5.89 8.98 L11.71 12.54"/><circle cx="11.71" cy="3.45" r="1.85" fill="currentColor" stroke="none"/><circle cx="4.28" cy="8" r="1.85" fill="currentColor" stroke="none"/><circle cx="11.71" cy="12.54" r="1.85" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Share nodes (Actions). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ShareNodesIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
