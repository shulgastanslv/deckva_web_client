import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M4.66 10 A5.33 5.33 0 1 0 15.33 10 A5.33 5.33 0 1 0 4.66 10 Z"/><path d="M6.53 5.94 L7.22 3.17 A1.6 1.6 0 0 1 8.77 2 L11.22 2 A1.6 1.6 0 0 1 12.77 3.17 L13.46 5.94 M6.53 14.05 L7.22 16.82 A1.6 1.6 0 0 0 8.77 18 L11.22 18 A1.6 1.6 0 0 0 12.77 16.82 L13.46 14.05"/><path d="M10 7.86 L10 9.23 C10 9.71 10.22 10.17 10.60 10.48 L11.33 11.06"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 7.86 L10 9.23 C10 9.71 10.22 10.17 10.60 10.48 L11.33 11.06" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.66 10 A5.33 5.33 0 1 0 15.33 10 A5.33 5.33 0 1 0 4.66 10 Z" fill="currentColor"/></g><path d="M6.53 5.94 L7.22 3.17 A1.6 1.6 0 0 1 8.77 2 L11.22 2 A1.6 1.6 0 0 1 12.77 3.17 L13.46 5.94 M6.53 14.05 L7.22 16.82 A1.6 1.6 0 0 0 8.77 18 L11.22 18 A1.6 1.6 0 0 0 12.77 16.82 L13.46 14.05"/>';
const o16 = '<path d="M3.98 8 A4.26 4.26 0 1 0 12.51 8 A4.26 4.26 0 1 0 3.98 8 Z"/><path d="M5.47 4.83 L6.03 2.66 A1.28 1.28 0 0 1 7.26 1.75 L9.23 1.75 A1.28 1.28 0 0 1 10.46 2.66 L11.02 4.83 M5.47 11.16 L6.03 13.33 A1.28 1.28 0 0 0 7.26 14.25 L9.23 14.25 A1.28 1.28 0 0 0 10.46 13.33 L11.02 11.16"/><path d="M8.25 6.33 L8.25 7.4 C8.25 7.77 8.42 8.13 8.73 8.37 L9.31 8.83"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 6.33 L8.25 7.4 C8.25 7.77 8.42 8.13 8.73 8.37 L9.31 8.83" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.98 8 A4.26 4.26 0 1 0 12.51 8 A4.26 4.26 0 1 0 3.98 8 Z" fill="currentColor"/></g><path d="M5.47 4.83 L6.03 2.66 A1.28 1.28 0 0 1 7.26 1.75 L9.23 1.75 A1.28 1.28 0 0 1 10.46 2.66 L11.02 4.83 M5.47 11.16 L6.03 13.33 A1.28 1.28 0 0 0 7.26 14.25 L9.23 14.25 A1.28 1.28 0 0 0 10.46 13.33 L11.02 11.16"/>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Watch (Devices). Outline and Solid, drawn at 20 px and fitted to 16. */
export function WatchIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
