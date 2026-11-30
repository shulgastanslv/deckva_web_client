import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M6.65 3 L13.35 3 C17.34 3 18 3.69 18 7.87 L18 9.12 C18 13.30 17.34 14 13.35 14 L6.65 14 C2.66 14 2 13.30 2 9.12 L2 7.87 C2 3.69 2.66 3 6.65 3 Z"/><path d="M10 14 L10 17 M6.5 17 L13.5 17"/><path d="M7.5 8.76 L8.46 9.77 C8.89 10.22 9.60 10.22 10.03 9.77 L12.75 6.92"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.5 8.76 L8.46 9.77 C8.89 10.22 9.60 10.22 10.03 9.77 L12.75 6.92" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.65 3 L13.35 3 C17.34 3 18 3.69 18 7.87 L18 9.12 C18 13.30 17.34 14 13.35 14 L6.65 14 C2.66 14 2 13.30 2 9.12 L2 7.87 C2 3.69 2.66 3 6.65 3 Z" fill="currentColor"/></g><path d="M10 14 L10 17 M6.5 17 L13.5 17"/>';
const o16 = '<path d="M5.52 2.25 L10.76 2.25 C13.75 2.25 14.25 2.78 14.25 6.01 L14.25 6.98 C14.25 10.21 13.75 10.75 10.76 10.75 L5.52 10.75 C2.28 10.75 1.75 10.21 1.75 6.98 L1.75 6.01 C1.75 2.78 2.28 2.25 5.52 2.25 Z"/><path d="M8.25 10.75 L8.25 13.25 M5.40 13.25 L10.87 13.25"/><path d="M6.21 6.70 L7.00 7.48 C7.35 7.83 7.92 7.83 8.27 7.48 L10.31 5.28"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.21 6.70 L7.00 7.48 C7.35 7.83 7.92 7.83 8.27 7.48 L10.31 5.28" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.52 2.25 L10.76 2.25 C13.75 2.25 14.25 2.78 14.25 6.01 L14.25 6.98 C14.25 10.21 13.75 10.75 10.76 10.75 L5.52 10.75 C2.28 10.75 1.75 10.21 1.75 6.98 L1.75 6.01 C1.75 2.78 2.28 2.25 5.52 2.25 Z" fill="currentColor"/></g><path d="M8.25 10.75 L8.25 13.25 M5.40 13.25 L10.87 13.25"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Monitor check (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MonitorCheckIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
