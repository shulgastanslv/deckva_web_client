import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5 4.32 L5 7.41 A2.58 2.58 0 0 0 7.77 10 L12.22 10 A2.58 2.58 0 0 0 15 7.41 L15 4.32 M10 10 L10 15.67"/><circle cx="5" cy="4.32" r="2.32" fill="currentColor" stroke="none"/><circle cx="15" cy="4.32" r="2.32" fill="currentColor" stroke="none"/><circle cx="10" cy="15.67" r="2.32" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M4.25 3.70 L4.25 6.18 A2.06 2.06 0 0 0 6.47 8.25 L9.80 8.25 A2.06 2.06 0 0 0 11.75 6.18 L11.75 3.70 M8.25 8.25 L8.25 12.79"/><circle cx="4.25" cy="3.70" r="1.85" fill="currentColor" stroke="none"/><circle cx="11.75" cy="3.70" r="1.85" fill="currentColor" stroke="none"/><circle cx="8.25" cy="12.79" r="1.85" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Git fork (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GitForkIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
