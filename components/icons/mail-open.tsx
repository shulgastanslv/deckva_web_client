import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M3.78 6.48 L7.07 3.87 C9.58 1.88 10.41 1.88 12.92 3.87 L16.21 6.48 C17.74 7.69 18 8.21 18 10.17 L18 12.44 C18 16.35 17.35 17 13.44 17 L6.55 17 C2.64 17 2 16.35 2 12.44 L2 10.17 C2 8.21 2.25 7.69 3.78 6.48 Z"/><path d="M3.37 9.27 L9.27 12.95 A1.37 1.37 0 0 0 10.73 12.95 L16.62 9.27"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M3.37 9.27 L9.27 12.95 A1.37 1.37 0 0 0 10.73 12.95 L16.62 9.27" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.78 6.48 L7.07 3.87 C9.58 1.88 10.41 1.88 12.92 3.87 L16.21 6.48 C17.74 7.69 18 8.21 18 10.17 L18 12.44 C18 16.35 17.35 17 13.44 17 L6.55 17 C2.64 17 2 16.35 2 12.44 L2 10.17 C2 8.21 2.25 7.69 3.78 6.48 Z" fill="currentColor"/></g>';
const o16 = '<path d="M3.14 5.33 L5.71 3.24 C7.67 1.65 8.32 1.65 10.28 3.24 L12.85 5.33 C14.05 6.30 14.25 6.72 14.25 8.28 L14.25 10.10 C14.25 13.23 13.74 13.75 10.69 13.75 L5.30 13.75 C2.25 13.75 1.75 13.23 1.75 10.10 L1.75 8.28 C1.75 6.72 1.94 6.30 3.14 5.33 Z"/><path d="M2.82 7.57 L7.42 10.51 A1.10 1.10 0 0 0 8.57 10.51 L13.17 7.57"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M2.82 7.57 L7.42 10.51 A1.10 1.10 0 0 0 8.57 10.51 L13.17 7.57" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M3.14 5.33 L5.71 3.24 C7.67 1.65 8.32 1.65 10.28 3.24 L12.85 5.33 C14.05 6.30 14.25 6.72 14.25 8.28 L14.25 10.10 C14.25 13.23 13.74 13.75 10.69 13.75 L5.30 13.75 C2.25 13.75 1.75 13.23 1.75 10.10 L1.75 8.28 C1.75 6.72 1.94 6.30 3.14 5.33 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Mail open (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MailOpenIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
