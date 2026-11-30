import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M5.79 16.83 C3.47 16.83 1.84 15.10 1.84 12.89 C1.84 10.84 3.37 9.21 5.31 9.00 C5.89 6.00 8.10 3.95 10.94 3.95 C14.10 3.95 16.57 6.52 16.57 9.73 L16.57 9.89 C17.52 10.52 18.15 11.63 18.15 12.89 C18.15 15.05 16.47 16.83 14.31 16.83 Z"/><path d="M10 13.68 L10 9.50 M7.89 11.05 L9.05 9.89 C9.57 9.37 10.42 9.37 10.94 9.89 L12.10 11.05"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M10 13.68 L10 9.50 M7.89 11.05 L9.05 9.89 C9.57 9.37 10.42 9.37 10.94 9.89 L12.10 11.05" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M5.79 16.83 C3.47 16.83 1.84 15.10 1.84 12.89 C1.84 10.84 3.37 9.21 5.31 9.00 C5.89 6.00 8.10 3.95 10.94 3.95 C14.10 3.95 16.57 6.52 16.57 9.73 L16.57 9.89 C17.52 10.52 18.15 11.63 18.15 12.89 C18.15 15.05 16.47 16.83 14.31 16.83 Z" fill="currentColor"/></g>';
const o16 = '<path d="M4.88 13.47 C3.03 13.47 1.72 12.08 1.72 10.31 C1.72 8.67 2.94 7.36 4.50 7.2 C4.96 4.80 6.73 3.16 9.00 3.16 C11.53 3.16 13.51 5.22 13.51 7.79 L13.51 7.91 C14.26 8.42 14.77 9.30 14.77 10.31 C14.77 12.04 13.42 13.47 11.70 13.47 Z"/><path d="M8.25 10.94 L8.25 7.60 M6.56 8.84 L7.49 7.91 C7.91 7.49 8.58 7.49 9.00 7.91 L9.93 8.84"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.25 10.94 L8.25 7.60 M6.56 8.84 L7.49 7.91 C7.91 7.49 8.58 7.49 9.00 7.91 L9.93 8.84" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M4.88 13.47 C3.03 13.47 1.72 12.08 1.72 10.31 C1.72 8.67 2.94 7.36 4.50 7.2 C4.96 4.80 6.73 3.16 9.00 3.16 C11.53 3.16 13.51 5.22 13.51 7.79 L13.51 7.91 C14.26 8.42 14.77 9.30 14.77 10.31 C14.77 12.04 13.42 13.47 11.70 13.47 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Cloud upload (Files). Outline and Solid, drawn at 20 px and fitted to 16. */
export function CloudUploadIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
