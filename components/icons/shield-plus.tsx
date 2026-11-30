import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.76 2.69 C9.49 2.21 10.50 2.21 11.23 2.69 C12.52 3.54 13.75 4.08 14.92 4.24 A2.13 2.13 0 0 1 17 6.37 L17 10 C17 13.84 14.36 16.4 11.23 17.84 C10.44 18.21 9.55 18.21 8.76 17.84 C5.63 16.4 3 13.84 3 10 L3 6.37 A2.13 2.13 0 0 1 5.07 4.24 C6.24 4.08 7.48 3.54 8.76 2.69 Z"/><path d="M10 7.6 L10 12.4 M7.48 10 L12.52 10"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 7.6 L10 12.4 M7.48 10 L12.52 10" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.76 2.69 C9.49 2.21 10.50 2.21 11.23 2.69 C12.52 3.54 13.75 4.08 14.92 4.24 A2.13 2.13 0 0 1 17 6.37 L17 10 C17 13.84 14.36 16.4 11.23 17.84 C10.44 18.21 9.55 18.21 8.76 17.84 C5.63 16.4 3 13.84 3 10 L3 6.37 A2.13 2.13 0 0 1 5.07 4.24 C6.24 4.08 7.48 3.54 8.76 2.69 Z" fill="currentColor"/></g>';
const o16 = '<path d="M7.28 2.40 C7.85 2.02 8.61 2.02 9.13 2.40 C10.05 3.08 10.93 3.51 11.77 3.64 A1.70 1.70 0 0 1 13.25 5.34 L13.25 8.25 C13.25 11.32 11.37 13.37 9.13 14.52 C8.57 14.82 7.89 14.82 7.28 14.52 C4.81 13.37 2.75 11.32 2.75 8.25 L2.75 5.34 A1.70 1.70 0 0 1 4.37 3.64 C5.30 3.51 6.27 3.08 7.28 2.40 Z"/><path d="M8.25 6.33 L8.25 10.17 M6.27 8.25 L10.05 8.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 6.33 L8.25 10.17 M6.27 8.25 L10.05 8.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.28 2.40 C7.85 2.02 8.61 2.02 9.13 2.40 C10.05 3.08 10.93 3.51 11.77 3.64 A1.70 1.70 0 0 1 13.25 5.34 L13.25 8.25 C13.25 11.32 11.37 13.37 9.13 14.52 C8.57 14.82 7.89 14.82 7.28 14.52 C4.81 13.37 2.75 11.32 2.75 8.25 L2.75 5.34 A1.70 1.70 0 0 1 4.37 3.64 C5.30 3.51 6.27 3.08 7.28 2.40 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Shield plus (Security). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ShieldPlusIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
