import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.98 3 L12.32 3 C17.16 3 18 3.77 18 8.42 L18 10.96 C18 16.23 17.16 17 12.32 17 L7.98 17 C2.85 17 2 16.23 2 10.96 L2 8.42 C2 3.77 2.85 3 7.98 3 Z"/><path d="M11.1 9 L13.9 9 A1.17 1.17 0 0 1 15 10.37 L15 12.62 A1.17 1.17 0 0 1 13.9 14 L11.1 14 A1.17 1.17 0 0 1 10 12.62 L10 10.37 A1.17 1.17 0 0 1 11.1 9 Z" fill="currentColor" stroke="none"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M11.1 9 L13.9 9 A1.17 1.17 0 0 1 15 10.37 L15 12.62 A1.17 1.17 0 0 1 13.9 14 L11.1 14 A1.17 1.17 0 0 1 10 12.62 L10 10.37 A1.17 1.17 0 0 1 11.1 9 Z" fill="#000" stroke="none"/></mask><g mask="url(#__ID__0)"><path d="M7.98 3 L12.32 3 C17.16 3 18 3.77 18 8.42 L18 10.96 C18 16.23 17.16 17 12.32 17 L7.98 17 C2.85 17 2 16.23 2 10.96 L2 8.42 C2 3.77 2.85 3 7.98 3 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.24 2.25 L9.84 2.25 C13.69 2.25 14.25 2.95 14.25 7.22 L14.25 8.93 C14.25 12.98 13.69 13.75 9.84 13.75 L6.24 13.75 C2.38 13.75 1.75 12.98 1.75 8.93 L1.75 7.22 C1.75 2.95 2.38 2.25 6.24 2.25 Z"/><path d="M8.74 7.75 L11.26 7.75 A0.93 0.93 0 0 1 12.25 8.57 L12.25 9.92 A0.93 0.93 0 0 1 11.26 10.75 L8.74 10.75 A0.93 0.93 0 0 1 7.75 9.92 L7.75 8.57 A0.93 0.93 0 0 1 8.74 7.75 Z" fill="currentColor" stroke="none"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M8.74 7.75 L11.26 7.75 A0.93 0.93 0 0 1 12.25 8.57 L12.25 9.92 A0.93 0.93 0 0 1 11.26 10.75 L8.74 10.75 A0.93 0.93 0 0 1 7.75 9.92 L7.75 8.57 A0.93 0.93 0 0 1 8.74 7.75 Z" fill="#000" stroke="none"/></mask><g mask="url(#__ID__0)"><path d="M6.24 2.25 L9.84 2.25 C13.69 2.25 14.25 2.95 14.25 7.22 L14.25 8.93 C14.25 12.98 13.69 13.75 9.84 13.75 L6.24 13.75 C2.38 13.75 1.75 12.98 1.75 8.93 L1.75 7.22 C1.75 2.95 2.38 2.25 6.24 2.25 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Picture in picture (Interface). Outline and Solid, drawn at 20 px and fitted to 16. */
export function PictureInPictureIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
