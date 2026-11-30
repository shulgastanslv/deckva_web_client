import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M9.73 4 L13 4 A2.75 2.75 0 0 1 16 7 L16 13.3 M11.5 1.79 L10.18 3.00 C9.58 3.55 9.58 4.48 10.18 5.08 L11.5 6.4 M10.26 16 L7 16 A2.75 2.75 0 0 1 4 13 L4 6.7 M8.5 13.6 L9.82 14.92 C10.41 15.51 10.41 16.44 9.82 16.99 L8.5 18.20"/><circle cx="4" cy="4" r="2.48" fill="currentColor" stroke="none"/><circle cx="16" cy="16" r="2.48" fill="currentColor" stroke="none"/>';
const o16 = '<path d="M7.81 3.75 L10.12 3.75 A2.20 2.20 0 0 1 12.25 5.87 L12.25 10.33 M9.06 1.98 L8.12 2.95 C7.70 3.39 7.70 4.09 8.12 4.51 L9.06 5.45 M8.19 12.25 L5.87 12.25 A2.20 2.20 0 0 1 3.75 10.12 L3.75 5.66 M6.93 10.55 L7.87 11.48 C8.29 11.90 8.29 12.60 7.87 13.04 L6.93 14.01"/><circle cx="3.75" cy="3.75" r="1.98" fill="currentColor" stroke="none"/><circle cx="12.25" cy="12.25" r="1.98" fill="currentColor" stroke="none"/>';
const data = { o20, s20: o20, o16, s16: o16 };

/** Git compare arrows (Development). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GitCompareArrowsIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
