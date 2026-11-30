import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.57 9 L13.42 9 C17.34 9 17.99 9.63 17.99 13.5 L17.99 13.5 C17.99 17.36 17.34 18 13.42 18 L6.57 18 C2.65 18 2.01 17.36 2.01 13.5 L2.01 13.5 C2.01 9.63 2.65 9 6.57 9 Z"/><path d="M6 9 L6 6.72 A3.99 3.99 0 0 1 14 6.72 L14 9"/><circle cx="10" cy="12.65" r="1.48" fill="currentColor" stroke="none"/><path d="M10 12.65 L10 15.18"/>';
const s20 = '<path d="M6 9 L6 6.72 A3.99 3.99 0 0 1 14 6.72 L14 9"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="10" cy="12.65" r="1.48" fill="#000"/><path d="M10 12.65 L10 15.18" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.57 9 L13.42 9 C17.34 9 17.99 9.63 17.99 13.5 L17.99 13.5 C17.99 17.36 17.34 18 13.42 18 L6.57 18 C2.65 18 2.01 17.36 2.01 13.5 L2.01 13.5 C2.01 9.63 2.65 9 6.57 9 Z" fill="currentColor"/></g>';
const o16 = '<path d="M5.25 7.25 L10.82 7.25 C13.92 7.25 14.44 7.74 14.44 10.75 L14.44 10.75 C14.44 13.75 13.92 14.25 10.82 14.25 L5.25 14.25 C2.07 14.25 1.55 13.75 1.55 10.75 L1.55 10.75 C1.55 7.74 2.07 7.25 5.25 7.25 Z"/><path d="M4.75 7.25 L4.75 5.42 A3.19 3.19 0 0 1 11.25 5.42 L11.25 7.25"/><circle cx="8.25" cy="10.09" r="1.18" fill="currentColor" stroke="none"/><path d="M8.25 10.09 L8.25 12.06"/>';
const s16 = '<path d="M4.75 7.25 L4.75 5.42 A3.19 3.19 0 0 1 11.25 5.42 L11.25 7.25"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="8.25" cy="10.09" r="1.18" fill="#000"/><path d="M8.25 10.09 L8.25 12.06" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.25 7.25 L10.82 7.25 C13.92 7.25 14.44 7.74 14.44 10.75 L14.44 10.75 C14.44 13.75 13.92 14.25 10.82 14.25 L5.25 14.25 C2.07 14.25 1.55 13.75 1.55 10.75 L1.55 10.75 C1.55 7.74 2.07 7.25 5.25 7.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Lock keyhole (Security). Outline and Solid, drawn at 20 px and fitted to 16. */
export function LockKeyholeIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
