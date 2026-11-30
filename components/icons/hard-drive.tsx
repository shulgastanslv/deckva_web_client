import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.86 3 L13.13 3 C14.43 3 14.73 3.19 15.3 4.36 L17.84 9.68 A1.54 1.54 0 0 1 18 10.35 L18 13 C18 15.57 17.57 16 15.03 16 L4.96 16 C2.42 16 2 15.57 2 13 L2 10.35 A1.54 1.54 0 0 1 2.15 9.68 L4.7 4.36 C5.26 3.19 5.56 3 6.86 3 Z"/><path d="M2 10 L18 10"/><circle cx="5.61" cy="13.13" r="1.08" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M0.71 10 L19.29 10" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="5.61" cy="13.13" r="1.08" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M6.86 3 L13.13 3 C14.43 3 14.73 3.19 15.3 4.36 L17.84 9.68 A1.54 1.54 0 0 1 18 10.35 L18 13 C18 15.57 17.57 16 15.03 16 L4.96 16 C2.42 16 2 15.57 2 13 L2 10.35 A1.54 1.54 0 0 1 2.15 9.68 L4.7 4.36 C5.26 3.19 5.56 3 6.86 3 Z" fill="currentColor"/></g>';
const o16 = '<path d="M5.54 2.75 L10.45 2.75 C11.46 2.75 11.70 2.90 12.14 3.82 L14.13 7.99 A1.23 1.23 0 0 1 14.25 8.51 L14.25 10.5 C14.25 12.43 13.92 12.75 11.93 12.75 L4.06 12.75 C2.07 12.75 1.75 12.43 1.75 10.5 L1.75 8.51 A1.23 1.23 0 0 1 1.86 7.99 L3.86 3.82 C4.29 2.90 4.53 2.75 5.54 2.75 Z"/><path d="M1.75 8.25 L14.25 8.25"/><circle cx="4.57" cy="10.59" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M0.71 8.25 L15.28 8.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="4.57" cy="10.59" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M5.54 2.75 L10.45 2.75 C11.46 2.75 11.70 2.90 12.14 3.82 L14.13 7.99 A1.23 1.23 0 0 1 14.25 8.51 L14.25 10.5 C14.25 12.43 13.92 12.75 11.93 12.75 L4.06 12.75 C2.07 12.75 1.75 12.43 1.75 10.5 L1.75 8.51 A1.23 1.23 0 0 1 1.86 7.99 L3.86 3.82 C4.29 2.90 4.53 2.75 5.54 2.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Hard drive (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function HardDriveIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
