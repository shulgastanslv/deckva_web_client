import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.48 2 L11.51 2 C15.36 2 16 2.66 16 6.65 L16 13.51 C16 17.36 15.36 18 11.51 18 L8.48 18 C4.63 18 4 17.36 4 13.51 L4 6.65 C4 2.66 4.63 2 8.48 2 Z"/><path d="M10 5.54 L10 10.36 M7.94 8 L12.05 8"/><path d="M9 18 L9 15.10 A1.33 1.33 0 0 1 11 15.10 L11 18"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 5.54 L10 10.36 M7.94 8 L12.05 8" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M9 18 L9 15.10 A1.33 1.33 0 0 1 11 15.10 L11 18" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.48 2 L11.51 2 C15.36 2 16 2.66 16 6.65 L16 13.51 C16 17.36 15.36 18 11.51 18 L8.48 18 C4.63 18 4 17.36 4 13.51 L4 6.65 C4 2.66 4.63 2 8.48 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.34 1.75 L9.66 1.75 C12.74 1.75 13.25 2.24 13.25 5.23 L13.25 10.66 C13.25 13.74 12.74 14.25 9.66 14.25 L6.34 14.25 C3.25 14.25 2.75 13.74 2.75 10.66 L2.75 5.23 C2.75 2.24 3.25 1.75 6.34 1.75 Z"/><path d="M8.25 4.40 L8.25 8.14 M5.90 6.25 L10.09 6.25"/><path d="M6.75 14.25 L6.75 11.93 A1.06 1.06 0 0 1 9.25 11.93 L9.25 14.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 4.40 L8.25 8.14 M5.90 6.25 L10.09 6.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M6.75 14.25 L6.75 11.93 A1.06 1.06 0 0 1 9.25 11.93 L9.25 14.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.34 1.75 L9.66 1.75 C12.74 1.75 13.25 2.24 13.25 5.23 L13.25 10.66 C13.25 13.74 12.74 14.25 9.66 14.25 L6.34 14.25 C3.25 14.25 2.75 13.74 2.75 10.66 L2.75 5.23 C2.75 2.24 3.25 1.75 6.34 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Hospital (Health). Outline and Solid, drawn at 20 px and fitted to 16. */
export function HospitalIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
