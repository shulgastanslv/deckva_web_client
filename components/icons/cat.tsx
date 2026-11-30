import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.54 6.63 C3.09 4.10 3.54 1.86 4.66 1.86 C5.62 1.86 6.91 2.81 8.03 4.10 A7.57 7.57 0 0 1 11.96 4.10 C13.08 2.81 14.37 1.86 15.33 1.86 C16.45 1.86 16.90 4.10 16.45 6.63 A7.57 7.57 0 1 1 3.54 6.63 Z"/><circle cx="10" cy="11.96" r="1.40" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="10" cy="11.96" r="1.51" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M3.54 6.63 C3.09 4.10 3.54 1.86 4.66 1.86 C5.62 1.86 6.91 2.81 8.03 4.10 A7.57 7.57 0 0 1 11.96 4.10 C13.08 2.81 14.37 1.86 15.33 1.86 C16.45 1.86 16.90 4.10 16.45 6.63 A7.57 7.57 0 1 1 3.54 6.63 Z" fill="currentColor"/></g>';
const o16 = '<path d="M2.83 5.30 C2.47 3.28 2.83 1.48 3.73 1.48 C4.49 1.48 5.53 2.25 6.42 3.28 A6.06 6.06 0 0 1 9.57 3.28 C10.47 2.25 11.50 1.48 12.26 1.48 C13.16 1.48 13.52 3.28 13.16 5.30 A6.06 6.06 0 1 1 2.83 5.30 Z"/><circle cx="8" cy="9.57" r="1.12" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="8" cy="9.57" r="1.21" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M2.83 5.30 C2.47 3.28 2.83 1.48 3.73 1.48 C4.49 1.48 5.53 2.25 6.42 3.28 A6.06 6.06 0 0 1 9.57 3.28 C10.47 2.25 11.50 1.48 12.26 1.48 C13.16 1.48 13.52 3.28 13.16 5.30 A6.06 6.06 0 1 1 2.83 5.30 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Cat (Nature). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CatIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
