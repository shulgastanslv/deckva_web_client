import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M7.78 4 L12.21 4 C17.17 4 18 4.77 18 9.42 L18 10.57 C18 15.23 17.17 16 12.21 16 L7.78 16 C2.82 16 2 15.23 2 10.57 L2 9.42 C2 4.77 2.82 4 7.78 4 Z"/><path d="M5.73 8 L9.24 10.26 A1.33 1.33 0 0 0 10.75 10.26 L14.26 8"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M5.73 8 L9.24 10.26 A1.33 1.33 0 0 0 10.75 10.26 L14.26 8" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M7.78 4 L12.21 4 C17.17 4 18 4.77 18 9.42 L18 10.57 C18 15.23 17.17 16 12.21 16 L7.78 16 C2.82 16 2 15.23 2 10.57 L2 9.42 C2 4.77 2.82 4 7.78 4 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.27 2.75 L9.72 2.75 C13.60 2.75 14.25 3.42 14.25 7.49 L14.25 8.50 C14.25 12.57 13.60 13.25 9.72 13.25 L6.27 13.25 C2.39 13.25 1.75 12.57 1.75 8.50 L1.75 7.49 C1.75 3.42 2.39 2.75 6.27 2.75 Z"/><path d="M4.66 6.25 L7.41 8.23 A1.06 1.06 0 0 0 8.59 8.23 L11.33 6.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M4.66 6.25 L7.41 8.23 A1.06 1.06 0 0 0 8.59 8.23 L11.33 6.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.27 2.75 L9.72 2.75 C13.60 2.75 14.25 3.42 14.25 7.49 L14.25 8.50 C14.25 12.57 13.60 13.25 9.72 13.25 L6.27 13.25 C2.39 13.25 1.75 12.57 1.75 8.50 L1.75 7.49 C1.75 3.42 2.39 2.75 6.27 2.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Mail (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MailIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
