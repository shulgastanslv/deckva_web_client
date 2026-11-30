import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M10 17.72 C9.66 17.72 9.33 17.61 9.06 17.39 C5.14 14.35 2 11.6 2 7.79 C2 5.2 3.98 3.10 6.57 3.10 C8.01 3.10 9.28 3.82 10 4.92 C10.71 3.82 11.98 3.10 13.42 3.10 C16.01 3.10 18 5.2 18 7.79 C18 11.6 14.85 14.35 10.93 17.39 C10.66 17.61 10.33 17.72 10 17.72 Z"/><path d="M5.86 10 L7.24 10 L8.62 7.79 L10.82 12.48 L12.20 10 L14.13 10"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M5.86 10 L7.24 10 L8.62 7.79 L10.82 12.48 L12.20 10 L14.13 10" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M10 17.72 C9.66 17.72 9.33 17.61 9.06 17.39 C5.14 14.35 2 11.6 2 7.79 C2 5.2 3.98 3.10 6.57 3.10 C8.01 3.10 9.28 3.82 10 4.92 C10.71 3.82 11.98 3.10 13.42 3.10 C16.01 3.10 18 5.2 18 7.79 C18 11.6 14.85 14.35 10.93 17.39 C10.66 17.61 10.33 17.72 10 17.72 Z" fill="currentColor"/></g>';
const o16 = '<path d="M8 14.42 C7.73 14.42 7.47 14.34 7.25 14.16 C4.11 11.73 1.6 9.53 1.6 6.48 C1.6 4.41 3.18 2.73 5.26 2.73 C6.41 2.73 7.42 3.30 8 4.18 C8.57 3.30 9.58 2.73 10.73 2.73 C12.81 2.73 14.4 4.41 14.4 6.48 C14.4 9.53 11.88 11.73 8.75 14.16 C8.53 14.34 8.26 14.42 8 14.42 Z"/><path d="M4.69 8.25 L5.79 8.25 L6.89 6.48 L8.66 10.23 L9.76 8.25 L11.31 8.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M4.69 8.25 L5.79 8.25 L6.89 6.48 L8.66 10.23 L9.76 8.25 L11.31 8.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8 14.42 C7.73 14.42 7.47 14.34 7.25 14.16 C4.11 11.73 1.6 9.53 1.6 6.48 C1.6 4.41 3.18 2.73 5.26 2.73 C6.41 2.73 7.42 3.30 8 4.18 C8.57 3.30 9.58 2.73 10.73 2.73 C12.81 2.73 14.4 4.41 14.4 6.48 C14.4 9.53 11.88 11.73 8.75 14.16 C8.53 14.34 8.26 14.42 8 14.42 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Heart pulse (Health). Outline and Solid, drawn at 20 px and fitted to 16. */
export function HeartPulseIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
