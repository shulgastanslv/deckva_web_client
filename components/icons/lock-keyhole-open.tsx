import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.57 9 L13.42 9 C17.33 9 17.98 9.63 17.98 13.5 L17.98 13.5 C17.98 17.36 17.33 18 13.42 18 L6.57 18 C2.65 18 2.01 17.36 2.01 13.5 L2.01 13.5 C2.01 9.63 2.65 9 6.57 9 Z"/><path d="M6 9 L6 6.15 A3.99 3.99 0 0 1 13.85 5.11"/><circle cx="10" cy="12.65" r="1.48" fill="currentColor" stroke="none"/><path d="M10 12.65 L10 15.18"/>';
const s20 = '<path d="M6 9 L6 6.15 A3.99 3.99 0 0 1 13.85 5.11"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="10" cy="12.65" r="1.48" fill="#000"/><path d="M10 12.65 L10 15.18" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.57 9 L13.42 9 C17.33 9 17.98 9.63 17.98 13.5 L17.98 13.5 C17.98 17.36 17.33 18 13.42 18 L6.57 18 C2.65 18 2.01 17.36 2.01 13.5 L2.01 13.5 C2.01 9.63 2.65 9 6.57 9 Z" fill="currentColor"/></g>';
const o16 = '<path d="M5.25 7.25 L10.98 7.25 C14.11 7.25 14.63 7.74 14.63 10.75 L14.63 10.75 C14.63 13.75 14.11 14.25 10.98 14.25 L5.25 14.25 C2.07 14.25 1.55 13.75 1.55 10.75 L1.55 10.75 C1.55 7.74 2.07 7.25 5.25 7.25 Z"/><path d="M4.75 7.25 L4.75 4.97 A3.19 3.19 0 0 1 11.33 4.14"/><circle cx="8.25" cy="10.09" r="1.18" fill="currentColor" stroke="none"/><path d="M8.25 10.09 L8.25 12.06"/>';
const s16 = '<path d="M4.75 7.25 L4.75 4.97 A3.19 3.19 0 0 1 11.33 4.14"/><mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="8.25" cy="10.09" r="1.18" fill="#000"/><path d="M8.25 10.09 L8.25 12.06" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.25 7.25 L10.98 7.25 C14.11 7.25 14.63 7.74 14.63 10.75 L14.63 10.75 C14.63 13.75 14.11 14.25 10.98 14.25 L5.25 14.25 C2.07 14.25 1.55 13.75 1.55 10.75 L1.55 10.75 C1.55 7.74 2.07 7.25 5.25 7.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Lock keyhole open (Security). Outline and Solid, drawn at 20 px and fitted to 16. */
export function LockKeyholeOpenIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
