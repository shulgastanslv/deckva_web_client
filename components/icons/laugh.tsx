import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M1.84 9.59 A8.16 8.16 0 1 0 18.16 9.59 A8.16 8.16 0 1 0 1.84 9.59 Z"/><circle cx="7.18" cy="7.34" r="1.18" fill="currentColor" stroke="none"/><circle cx="12.81" cy="7.34" r="1.18" fill="currentColor" stroke="none"/><path d="M6.06 11 L13.93 11 C13.93 13.81 12.25 15.22 10 15.22 C7.74 15.22 6.06 13.81 6.06 11 Z"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="7.18" cy="7.34" r="1.18" fill="#000"/><circle cx="12.81" cy="7.34" r="1.18" fill="#000"/><path d="M6.06 11 L13.93 11 C13.93 13.81 12.25 15.22 10 15.22 C7.74 15.22 6.06 13.81 6.06 11 Z" fill="#000" stroke="none"/></mask><g mask="url(#__ID__0)"><path d="M1.84 9.59 A8.16 8.16 0 1 0 18.16 9.59 A8.16 8.16 0 1 0 1.84 9.59 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.47 8.12 A6.52 6.52 0 1 0 14.52 8.12 A6.52 6.52 0 1 0 1.47 8.12 Z"/><circle cx="5.74" cy="6.32" r="1" fill="currentColor" stroke="none"/><circle cx="10.25" cy="6.32" r="1" fill="currentColor" stroke="none"/><path d="M4.84 9.25 L11.15 9.25 C11.15 11.50 9.80 12.62 8 12.62 C6.19 12.62 4.84 11.50 4.84 9.25 Z"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="5.74" cy="6.32" r="1" fill="#000"/><circle cx="10.25" cy="6.32" r="1" fill="#000"/><path d="M4.84 9.25 L11.15 9.25 C11.15 11.50 9.80 12.62 8 12.62 C6.19 12.62 4.84 11.50 4.84 9.25 Z" fill="#000" stroke="none"/></mask><g mask="url(#__ID__0)"><path d="M1.47 8.12 A6.52 6.52 0 1 0 14.52 8.12 A6.52 6.52 0 1 0 1.47 8.12 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Laugh (People). Outline and Solid, drawn at 20 px and fitted to 16. */
export function LaughIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
