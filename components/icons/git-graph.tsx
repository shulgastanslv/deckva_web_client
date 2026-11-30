import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4 3.94 L4 16 M10 3.94 L10 6.84 A3.15 3.15 0 0 1 6.57 10 L4 10 M16 7.36 L16 11.56 A4.47 4.47 0 0 1 11.14 16 L4 16"/><circle cx="4" cy="3.94" r="1.94" fill="currentColor" stroke="none"/><circle cx="10" cy="3.94" r="1.94" fill="currentColor" stroke="none"/><circle cx="16" cy="7.36" r="1.94" fill="currentColor" stroke="none"/><circle cx="4" cy="16" r="1.94" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M3.75 3.40 L3.75 12.75 M8.25 3.40 L8.25 5.72 A2.52 2.52 0 0 1 5.67 8.25 L3.75 8.25 M12.25 6.14 L12.25 9.42 A3.57 3.57 0 0 1 9.01 12.75 L3.75 12.75"/><circle cx="3.75" cy="3.40" r="1.55" fill="currentColor" stroke="none"/><circle cx="8.25" cy="3.40" r="1.55" fill="currentColor" stroke="none"/><circle cx="12.25" cy="6.14" r="1.55" fill="currentColor" stroke="none"/><circle cx="3.75" cy="12.75" r="1.55" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Git graph (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GitGraphIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
