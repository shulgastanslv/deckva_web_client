import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.5 6 L13.5 6 A4.5 4.5 0 0 1 18 10.5 L18 10.5 A4.5 4.5 0 0 1 13.5 15 L6.5 15 A4.5 4.5 0 0 1 2 10.5 L2 10.5 A4.5 4.5 0 0 1 6.5 6 Z"/><path d="M7 6 L7 15 M13 6 L13 15"/><circle cx="10" cy="9" r="0.95" fill="currentColor" stroke="none"/><circle cx="10" cy="12" r="0.95" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7 4.5 L7 16.5 M13 4.5 L13 16.5" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="10" cy="9" r="0.95" fill="#000"/><circle cx="10" cy="12" r="0.95" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M6.5 6 L13.5 6 A4.5 4.5 0 0 1 18 10.5 L18 10.5 A4.5 4.5 0 0 1 13.5 15 L6.5 15 A4.5 4.5 0 0 1 2 10.5 L2 10.5 A4.5 4.5 0 0 1 6.5 6 Z" fill="currentColor"/></g>';
const o16 = '<path d="M5.35 4.25 L10.65 4.25 A3.6 3.6 0 0 1 14.25 8 L14.25 8 A3.6 3.6 0 0 1 10.65 11.75 L5.35 11.75 A3.6 3.6 0 0 1 1.75 8 L1.75 8 A3.6 3.6 0 0 1 5.35 4.25 Z"/><path d="M5.75 4.25 L5.75 11.75 M10.25 4.25 L10.25 11.75"/><circle cx="8" cy="6.75" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="9.25" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.75 3.05 L5.75 12.95 M10.25 3.05 L10.25 12.95" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="8" cy="6.75" r="1" fill="#000"/><circle cx="8" cy="9.25" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M5.35 4.25 L10.65 4.25 A3.6 3.6 0 0 1 14.25 8 L14.25 8 A3.6 3.6 0 0 1 10.65 11.75 L5.35 11.75 A3.6 3.6 0 0 1 1.75 8 L1.75 8 A3.6 3.6 0 0 1 5.35 4.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Bandage (Health). Outline and Solid, drawn at 20 px and fitted to 16. */
export function BandageIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
