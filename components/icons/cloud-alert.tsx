import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.83 16.37 C3.67 16.37 2.16 14.75 2.16 12.69 C2.16 10.78 3.58 9.26 5.39 9.06 C5.93 6.27 7.99 4.36 10.63 4.36 C13.57 4.36 15.88 6.76 15.88 9.75 L15.88 9.90 C16.76 10.49 17.35 11.51 17.35 12.69 C17.35 14.70 15.78 16.37 13.77 16.37 Z"/><path d="M10 7.79 L10 10.49"/><circle cx="10" cy="13.18" r="0.95" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 7.79 L10 10.49" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="10" cy="13.18" r="0.95" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M5.83 16.37 C3.67 16.37 2.16 14.75 2.16 12.69 C2.16 10.78 3.58 9.26 5.39 9.06 C5.93 6.27 7.99 4.36 10.63 4.36 C13.57 4.36 15.88 6.76 15.88 9.75 L15.88 9.90 C16.76 10.49 17.35 11.51 17.35 12.69 C17.35 14.70 15.78 16.37 13.77 16.37 Z" fill="currentColor"/></g>';
const o16 = '<path d="M4.91 13.09 C3.19 13.09 1.97 11.80 1.97 10.15 C1.97 8.62 3.11 7.41 4.56 7.25 C4.99 5.02 6.64 3.49 8.76 3.49 C11.11 3.49 12.95 5.41 12.95 7.80 L12.95 7.92 C13.66 8.39 14.13 9.21 14.13 10.15 C14.13 11.76 12.87 13.09 11.26 13.09 Z"/><path d="M8.25 6.23 L8.25 8.39"/><circle cx="8.25" cy="10.54" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 6.23 L8.25 8.39" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="8.25" cy="10.54" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M4.91 13.09 C3.19 13.09 1.97 11.80 1.97 10.15 C1.97 8.62 3.11 7.41 4.56 7.25 C4.99 5.02 6.64 3.49 8.76 3.49 C11.11 3.49 12.95 5.41 12.95 7.80 L12.95 7.92 C13.66 8.39 14.13 9.21 14.13 10.15 C14.13 11.76 12.87 13.09 11.26 13.09 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Cloud alert (Data). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CloudAlertIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
