import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.87 16.45 C3.6 16.45 2 14.74 2 12.58 C2 10.56 3.49 8.96 5.40 8.76 C5.97 5.81 8.14 3.80 10.92 3.80 C14.02 3.80 16.45 6.33 16.45 9.48 L16.45 9.63 C17.38 10.25 18 11.34 18 12.58 C18 14.69 16.34 16.45 14.23 16.45 Z"/><path d="M10 8.19 L10 12.29 M7.93 10.77 L9.07 11.91 C9.58 12.42 10.41 12.42 10.92 11.91 L12.06 10.77"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 8.19 L10 12.29 M7.93 10.77 L9.07 11.91 C9.58 12.42 10.41 12.42 10.92 11.91 L12.06 10.77" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.87 16.45 C3.6 16.45 2 14.74 2 12.58 C2 10.56 3.49 8.96 5.40 8.76 C5.97 5.81 8.14 3.80 10.92 3.80 C14.02 3.80 16.45 6.33 16.45 9.48 L16.45 9.63 C17.38 10.25 18 11.34 18 12.58 C18 14.69 16.34 16.45 14.23 16.45 Z" fill="currentColor"/></g>';
const o16 = '<path d="M4.44 13.16 C2.63 13.16 1.35 11.79 1.35 10.06 C1.35 8.45 2.54 7.17 4.07 7.00 C4.52 4.65 6.26 3.04 8.49 3.04 C10.97 3.04 12.91 5.06 12.91 7.58 L12.91 7.71 C13.65 8.20 14.15 9.07 14.15 10.06 C14.15 11.75 12.82 13.16 11.13 13.16 Z"/><path d="M7.75 6.55 L7.75 9.83 M6.09 8.61 L7.00 9.52 C7.41 9.93 8.08 9.93 8.49 9.52 L9.40 8.61"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M7.75 6.55 L7.75 9.83 M6.09 8.61 L7.00 9.52 C7.41 9.93 8.08 9.93 8.49 9.52 L9.40 8.61" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.44 13.16 C2.63 13.16 1.35 11.79 1.35 10.06 C1.35 8.45 2.54 7.17 4.07 7.00 C4.52 4.65 6.26 3.04 8.49 3.04 C10.97 3.04 12.91 5.06 12.91 7.58 L12.91 7.71 C13.65 8.20 14.15 9.07 14.15 10.06 C14.15 11.75 12.82 13.16 11.13 13.16 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Cloud download (Files). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CloudDownloadIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
