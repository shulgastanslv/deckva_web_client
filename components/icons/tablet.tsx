import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.8 4 L13.2 4 C17.31 4 18 4.63 18 8.46 L18 11.53 C18 15.36 17.31 16 13.2 16 L6.8 16 C2.68 16 2 15.36 2 11.53 L2 8.46 C2 4.63 2.68 4 6.8 4 Z"/><circle cx="15.16" cy="10" r="1.01" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="15.16" cy="10" r="1.01" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M6.8 4 L13.2 4 C17.31 4 18 4.63 18 8.46 L18 11.53 C18 15.36 17.31 16 13.2 16 L6.8 16 C2.68 16 2 15.36 2 11.53 L2 8.46 C2 4.63 2.68 4 6.8 4 Z" fill="currentColor"/></g>';
const o16 = '<path d="M5.5 2.75 L10.5 2.75 C13.71 2.75 14.25 3.30 14.25 6.65 L14.25 9.34 C14.25 12.69 13.71 13.25 10.5 13.25 L5.5 13.25 C2.28 13.25 1.75 12.69 1.75 9.34 L1.75 6.65 C1.75 3.30 2.28 2.75 5.5 2.75 Z"/><circle cx="12.03" cy="8" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="12.03" cy="8" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M5.5 2.75 L10.5 2.75 C13.71 2.75 14.25 3.30 14.25 6.65 L14.25 9.34 C14.25 12.69 13.71 13.25 10.5 13.25 L5.5 13.25 C2.28 13.25 1.75 12.69 1.75 9.34 L1.75 6.65 C1.75 3.30 2.28 2.75 5.5 2.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Tablet (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function TabletIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
