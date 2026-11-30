import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M14.27 2.77 L4.80 6.47 A1.75 1.75 0 0 0 4.72 9.71 L8.17 11.24 A1.14 1.14 0 0 1 8.75 11.82 L10.28 15.27 A1.75 1.75 0 0 0 13.52 15.19 L17.22 5.72 A2.28 2.28 0 0 0 14.27 2.77 Z"/><path d="M8.57 11.42 L13.99 6.01"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M8.57 11.42 L13.99 6.01" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M14.27 2.77 L4.80 6.47 A1.75 1.75 0 0 0 4.72 9.71 L8.17 11.24 A1.14 1.14 0 0 1 8.75 11.82 L10.28 15.27 A1.75 1.75 0 0 0 13.52 15.19 L17.22 5.72 A2.28 2.28 0 0 0 14.27 2.77 Z" fill="currentColor"/></g>';
const o16 = '<path d="M11.41 2.21 L3.84 5.17 A1.40 1.40 0 0 0 3.78 7.77 L6.54 8.99 A0.91 0.91 0 0 1 7.00 9.46 L8.22 12.21 A1.40 1.40 0 0 0 10.82 12.15 L13.78 4.58 A1.82 1.82 0 0 0 11.41 2.21 Z"/><path d="M6.86 9.14 L11.19 4.80"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M6.86 9.14 L11.19 4.80" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M11.41 2.21 L3.84 5.17 A1.40 1.40 0 0 0 3.78 7.77 L6.54 8.99 A0.91 0.91 0 0 1 7.00 9.46 L8.22 12.21 A1.40 1.40 0 0 0 10.82 12.15 L13.78 4.58 A1.82 1.82 0 0 0 11.41 2.21 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Send (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function SendIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
