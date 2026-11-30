import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 18.13 C6.53 18.13 3.96 15.66 3.96 12.51 C3.96 10.63 4.70 9.00 5.90 7.48 C6.27 9.00 7.16 9.94 8.42 10.31 C8.00 6.95 9.47 4.12 11.67 2.13 C12.30 4.75 13.72 6.43 14.77 7.95 C15.61 9.21 16.03 10.73 16.03 12.51 C16.03 15.66 13.46 18.13 10 18.13 Z"/><path d="M7.90 13.56 C7.90 14.72 8.79 15.56 10 15.56"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.90 13.56 C7.90 14.72 8.79 15.56 10 15.56" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M10 18.13 C6.53 18.13 3.96 15.66 3.96 12.51 C3.96 10.63 4.70 9.00 5.90 7.48 C6.27 9.00 7.16 9.94 8.42 10.31 C8.00 6.95 9.47 4.12 11.67 2.13 C12.30 4.75 13.72 6.43 14.77 7.95 C15.61 9.21 16.03 10.73 16.03 12.51 C16.03 15.66 13.46 18.13 10 18.13 Z" fill="currentColor"/></g>';
const o16 = '<path d="M8 14.50 C5.23 14.50 3.17 12.53 3.17 10.01 C3.17 8.50 3.76 7.20 4.72 5.98 C5.02 7.20 5.73 7.95 6.74 8.25 C6.40 5.56 7.58 3.3 9.34 1.70 C9.84 3.80 10.98 5.14 11.81 6.36 C12.49 7.37 12.82 8.58 12.82 10.01 C12.82 12.53 10.77 14.50 8 14.50 Z"/><path d="M6.32 10.85 C6.32 11.77 7.03 12.44 8 12.44"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.32 10.85 C6.32 11.77 7.03 12.44 8 12.44" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8 14.50 C5.23 14.50 3.17 12.53 3.17 10.01 C3.17 8.50 3.76 7.20 4.72 5.98 C5.02 7.20 5.73 7.95 6.74 8.25 C6.40 5.56 7.58 3.3 9.34 1.70 C9.84 3.80 10.98 5.14 11.81 6.36 C12.49 7.37 12.82 8.58 12.82 10.01 C12.82 12.53 10.77 14.50 8 14.50 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Flame (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function FlameIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
