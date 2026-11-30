import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.97 8.69 A6.51 6.51 0 0 1 17 8.69 L17 16.51 C17 17.44 15.85 17.86 15.17 17.18 L14.13 16.14 C13.61 15.62 12.78 15.62 12.26 16.14 L11.21 17.18 C10.80 17.60 10.17 17.60 9.75 17.18 L8.71 16.14 C8.19 15.62 7.36 15.62 6.84 16.14 L5.8 17.18 C5.12 17.86 3.97 17.44 3.97 16.51 Z"/><circle cx="8.14" cy="8.95" r="1.19" fill="currentColor" stroke="none"/><circle cx="12.83" cy="8.95" r="1.19" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><circle cx="8.14" cy="8.95" r="1.19" fill="#000"/><circle cx="12.83" cy="8.95" r="1.19" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M3.97 8.69 A6.51 6.51 0 0 1 17 8.69 L17 16.51 C17 17.44 15.85 17.86 15.17 17.18 L14.13 16.14 C13.61 15.62 12.78 15.62 12.26 16.14 L11.21 17.18 C10.80 17.60 10.17 17.60 9.75 17.18 L8.71 16.14 C8.19 15.62 7.36 15.62 6.84 16.14 L5.8 17.18 C5.12 17.86 3.97 17.44 3.97 16.51 Z" fill="currentColor"/></g>';
const o16 = '<path d="M2.83 6.95 A5.20 5.20 0 0 1 13.25 6.95 L13.25 13.20 C13.25 13.95 12.33 14.29 11.79 13.75 L10.95 12.91 C10.54 12.50 9.87 12.50 9.45 12.91 L8.62 13.75 C8.29 14.08 7.79 14.08 7.45 13.75 L6.62 12.91 C6.20 12.50 5.54 12.50 5.12 12.91 L4.29 13.75 C3.74 14.29 2.83 13.95 2.83 13.20 Z"/><circle cx="6.16" cy="7.16" r="1" fill="currentColor" stroke="none"/><circle cx="9.91" cy="7.16" r="1" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><circle cx="6.16" cy="7.16" r="1" fill="#000"/><circle cx="9.91" cy="7.16" r="1" fill="#000"/></mask><g mask="url(#__ID__0)"><path d="M2.83 6.95 A5.20 5.20 0 0 1 13.25 6.95 L13.25 13.20 C13.25 13.95 12.33 14.29 11.79 13.75 L10.95 12.91 C10.54 12.50 9.87 12.50 9.45 12.91 L8.62 13.75 C8.29 14.08 7.79 14.08 7.45 13.75 L6.62 12.91 C6.20 12.50 5.54 12.50 5.12 12.91 L4.29 13.75 C3.74 14.29 2.83 13.95 2.83 13.20 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Ghost (Objects). Outline and Solid, drawn at 20 px and fitted to 16. */
export function GhostIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
