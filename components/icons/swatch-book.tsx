import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.5 2 L6.5 2 A1.57 1.57 0 0 1 8 3.66 L8 15 A3.14 3.14 0 0 1 2 15 L2 3.66 A1.57 1.57 0 0 1 3.5 2 Z"/><path d="M8 7.55 L11.78 3.66 A1.57 1.57 0 0 1 14.07 3.66 L16.10 5.75 A1.57 1.57 0 0 1 16.10 8.11 L12.32 12"/><path d="M8 12 L16.37 12 A1.57 1.57 0 0 1 18 13.5 L18 16.5 A1.57 1.57 0 0 1 16.37 18 L5 18"/><circle cx="5" cy="15" r="1.04" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="5" cy="15" r="1.04" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M3.5 2 L6.5 2 A1.57 1.57 0 0 1 8 3.66 L8 15 A3.14 3.14 0 0 1 2 15 L2 3.66 A1.57 1.57 0 0 1 3.5 2 Z" fill="currentColor"/></g><path d="M8 7.55 L11.78 3.66 A1.57 1.57 0 0 1 14.07 3.66 L16.10 5.75 A1.57 1.57 0 0 1 16.10 8.11 L12.32 12"/><path d="M8 12 L16.37 12 A1.57 1.57 0 0 1 18 13.5 L18 16.5 A1.57 1.57 0 0 1 16.37 18 L5 18"/>';
const o16 = '<path d="M3 1.75 L5.5 1.75 A1.25 1.25 0 0 1 6.75 3 L6.75 11.75 A2.51 2.51 0 0 1 1.75 11.75 L1.75 3 A1.25 1.25 0 0 1 3 1.75 Z"/><path d="M6.75 5.91 L9.77 3 A1.25 1.25 0 0 1 11.61 3 L13.23 4.56 A1.25 1.25 0 0 1 13.23 6.33 L10.20 9.25"/><path d="M6.75 9.25 L13.45 9.25 A1.25 1.25 0 0 1 14.75 10.5 L14.75 13 A1.25 1.25 0 0 1 13.45 14.25 L4.25 14.25"/><circle cx="4.25" cy="11.75" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="4.25" cy="11.75" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M3 1.75 L5.5 1.75 A1.25 1.25 0 0 1 6.75 3 L6.75 11.75 A2.51 2.51 0 0 1 1.75 11.75 L1.75 3 A1.25 1.25 0 0 1 3 1.75 Z" fill="currentColor"/></g><path d="M6.75 5.91 L9.77 3 A1.25 1.25 0 0 1 11.61 3 L13.23 4.56 A1.25 1.25 0 0 1 13.23 6.33 L10.20 9.25"/><path d="M6.75 9.25 L13.45 9.25 A1.25 1.25 0 0 1 14.75 10.5 L14.75 13 A1.25 1.25 0 0 1 13.45 14.25 L4.25 14.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Swatch book (Design). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SwatchBookIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
