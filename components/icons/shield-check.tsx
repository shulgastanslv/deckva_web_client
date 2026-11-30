import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.76 2.69 C9.49 2.21 10.50 2.21 11.23 2.69 C12.52 3.54 13.75 4.08 14.92 4.24 A2.13 2.13 0 0 1 17 6.37 L17 10 C17 13.84 14.36 16.4 11.23 17.84 C10.44 18.21 9.55 18.21 8.76 17.84 C5.63 16.4 3 13.84 3 10 L3 6.37 A2.13 2.13 0 0 1 5.07 4.24 C6.24 4.08 7.48 3.54 8.76 2.69 Z"/><path d="M7.2 10 L8.27 11.02 C8.76 11.49 9.55 11.49 10.04 11.02 L12.8 8.4"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M7.2 10 L8.27 11.02 C8.76 11.49 9.55 11.49 10.04 11.02 L12.8 8.4" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.76 2.69 C9.49 2.21 10.50 2.21 11.23 2.69 C12.52 3.54 13.75 4.08 14.92 4.24 A2.13 2.13 0 0 1 17 6.37 L17 10 C17 13.84 14.36 16.4 11.23 17.84 C10.44 18.21 9.55 18.21 8.76 17.84 C5.63 16.4 3 13.84 3 10 L3 6.37 A2.13 2.13 0 0 1 5.07 4.24 C6.24 4.08 7.48 3.54 8.76 2.69 Z" fill="currentColor"/></g>';
const o16 = '<path d="M7.07 2.15 C7.62 1.77 8.37 1.77 8.92 2.15 C9.89 2.83 10.81 3.26 11.69 3.39 A1.70 1.70 0 0 1 13.25 5.09 L13.25 8 C13.25 11.07 11.27 13.12 8.92 14.27 C8.33 14.57 7.66 14.57 7.07 14.27 C4.72 13.12 2.75 11.07 2.75 8 L2.75 5.09 A1.70 1.70 0 0 1 4.30 3.39 C5.18 3.26 6.11 2.83 7.07 2.15 Z"/><path d="M5.9 8 L6.70 8.82 C7.07 9.19 7.66 9.19 8.03 8.82 L10.1 6.72"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.9 8 L6.70 8.82 C7.07 9.19 7.66 9.19 8.03 8.82 L10.1 6.72" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.07 2.15 C7.62 1.77 8.37 1.77 8.92 2.15 C9.89 2.83 10.81 3.26 11.69 3.39 A1.70 1.70 0 0 1 13.25 5.09 L13.25 8 C13.25 11.07 11.27 13.12 8.92 14.27 C8.33 14.57 7.66 14.57 7.07 14.27 C4.72 13.12 2.75 11.07 2.75 8 L2.75 5.09 A1.70 1.70 0 0 1 4.30 3.39 C5.18 3.26 6.11 2.83 7.07 2.15 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Shield check (Security). Outline and Solid, drawn at 20 px and fitted to 16. */
export function ShieldCheckIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
