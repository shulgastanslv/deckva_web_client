import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M2 11.23 L2 6.76 C2 4.40 2.37 4 4.66 4 L6.01 4 C7.14 4 7.46 4.14 8.26 5 L8.26 5 C9.06 5.85 9.38 6 10.51 6 L13.6 6 C17.37 6 18 6.60 18 10.23 L18 11.23 C18 15.32 17.29 16 13.04 16 L6.96 16 C2.70 16 2 15.32 2 11.23 Z"/><path d="M10 8.56 L10 13.15 M7.86 11.64 L9.04 12.76 C9.57 13.27 10.43 13.27 10.96 12.76 L12.13 11.64"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 8.56 L10 13.15 M7.86 11.64 L9.04 12.76 C9.57 13.27 10.43 13.27 10.96 12.76 L12.13 11.64" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M2 11.23 L2 6.76 C2 4.40 2.37 4 4.66 4 L6.01 4 C7.14 4 7.46 4.14 8.26 5 L8.26 5 C9.06 5.85 9.38 6 10.51 6 L13.6 6 C17.37 6 18 6.60 18 10.23 L18 11.23 C18 15.32 17.29 16 13.04 16 L6.96 16 C2.70 16 2 15.32 2 11.23 Z" fill="currentColor"/></g>';
const o16 = '<path d="M1.75 9.19 L1.75 5.40 C1.75 3.55 2.05 3.25 3.91 3.25 L5.01 3.25 C5.93 3.25 6.19 3.35 6.84 4 L6.84 4 C7.49 4.64 7.75 4.75 8.64 4.75 L10.95 4.75 C13.78 4.75 14.25 5.26 14.25 8.34 L14.25 9.19 C14.25 12.67 13.72 13.25 10.53 13.25 L5.78 13.25 C2.32 13.25 1.75 12.67 1.75 9.19 Z"/><path d="M8.25 6.92 L8.25 10.82 M6.51 9.54 L7.47 10.50 C7.90 10.93 8.57 10.93 8.97 10.50 L9.85 9.54"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 6.92 L8.25 10.82 M6.51 9.54 L7.47 10.50 C7.90 10.93 8.57 10.93 8.97 10.50 L9.85 9.54" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M1.75 9.19 L1.75 5.40 C1.75 3.55 2.05 3.25 3.91 3.25 L5.01 3.25 C5.93 3.25 6.19 3.35 6.84 4 L6.84 4 C7.49 4.64 7.75 4.75 8.64 4.75 L10.95 4.75 C13.78 4.75 14.25 5.26 14.25 8.34 L14.25 9.19 C14.25 12.67 13.72 13.25 10.53 13.25 L5.78 13.25 C2.32 13.25 1.75 12.67 1.75 9.19 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Folder down (Files). Outline and Solid, drawn at 20 px and fitted to 16. */
export function FolderDownIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
