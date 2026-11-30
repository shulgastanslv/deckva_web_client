import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z"/><path d="M9.44 2 C11.37 2.60 11.93 4.48 10.44 5.47 C9.55 6.02 8.45 5.47 8.62 4.59 M7.24 12.75 C8.01 13.97 9.00 14.52 10 14.52 C10.99 14.52 11.98 13.97 12.75 12.75"/><circle cx="7.24" cy="9.72" r="1.04" fill="currentColor" stroke="none"/><circle cx="12.75" cy="9.72" r="1.04" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M9.44 2 C11.37 2.60 11.93 4.48 10.44 5.47 C9.55 6.02 8.45 5.47 8.62 4.59 M7.24 12.75 C8.01 13.97 9.00 14.52 10 14.52 C10.99 14.52 11.98 13.97 12.75 12.75" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="7.24" cy="9.72" r="1.04" fill="#000"/><circle cx="12.75" cy="9.72" r="1.04" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M2 10 A8 8 0 1 0 18 10 A8 8 0 1 0 2 10 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z"/><path d="M7.55 1.6 C9.10 2.08 9.54 3.58 8.35 4.38 C7.64 4.82 6.76 4.38 6.89 3.67 M5.79 10.20 C6.41 11.17 7.20 11.61 8 11.61 C8.79 11.61 9.58 11.17 10.20 10.20"/><circle cx="5.79" cy="7.77" r="1" fill="currentColor" stroke="none"/><circle cx="10.20" cy="7.77" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M7.55 1.6 C9.10 2.08 9.54 3.58 8.35 4.38 C7.64 4.82 6.76 4.38 6.89 3.67 M5.79 10.20 C6.41 11.17 7.20 11.61 8 11.61 C8.79 11.61 9.58 11.17 10.20 10.20" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="5.79" cy="7.77" r="1" fill="#000"/><circle cx="10.20" cy="7.77" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M1.6 8 A6.4 6.4 0 1 0 14.4 8 A6.4 6.4 0 1 0 1.6 8 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Baby (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BabyIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
