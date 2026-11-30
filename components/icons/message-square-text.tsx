import { HairlineIcon, type IconProps } from './icon-base';

const o20 = '<path d="M8.2 2 L11.8 2 C17.12 2 18 2.82 18 7.91 L18 8.85 C18 14.10 17.23 15 12.57 15 L7.73 15 A1.71 1.71 0 0 0 6.67 15.36 L4.57 16.99 A1.58 1.58 0 0 1 2 15.74 L2 7.91 C2 2.82 2.88 2 8.2 2 Z"/><path d="M6.28 6 L13.71 6 M6.28 10 L10.85 10"/>';
const s20 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20" stroke="none"><rect width="20" height="20" fill="#fff"/><path d="M6.28 6 L13.71 6 M6.28 10 L10.85 10" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M8.2 2 L11.8 2 C17.12 2 18 2.82 18 7.91 L18 8.85 C18 14.10 17.23 15 12.57 15 L7.73 15 A1.71 1.71 0 0 0 6.67 15.36 L4.57 16.99 A1.58 1.58 0 0 1 2 15.74 L2 7.91 C2 2.82 2.88 2 8.2 2 Z" fill="currentColor"/></g>';
const o16 = '<path d="M6.59 1.75 L9.40 1.75 C13.56 1.75 14.25 2.46 14.25 6.68 L14.25 7.39 C14.25 11.12 13.64 11.75 10.00 11.75 L6.22 11.75 A1.36 1.36 0 0 0 5.40 12.03 L3.75 13.34 A1.27 1.27 0 0 1 1.75 12.34 L1.75 6.68 C1.75 2.46 2.43 1.75 6.59 1.75 Z"/><path d="M5.09 5.25 L10.90 5.25 M5.09 8.25 L8.67 8.25"/>';
const s16 = '<mask id="__ID__0" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16" stroke="none"><rect width="16" height="16" fill="#fff"/><path d="M5.09 5.25 L10.90 5.25 M5.09 8.25 L8.67 8.25" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></mask><g mask="url(#__ID__0)"><path d="M6.59 1.75 L9.40 1.75 C13.56 1.75 14.25 2.46 14.25 6.68 L14.25 7.39 C14.25 11.12 13.64 11.75 10.00 11.75 L6.22 11.75 A1.36 1.36 0 0 0 5.40 12.03 L3.75 13.34 A1.27 1.27 0 0 1 1.75 12.34 L1.75 6.68 C1.75 2.46 2.43 1.75 6.59 1.75 Z" fill="currentColor"/></g>';
const data = { o20, s20: s20, o16, s16: s16 };

/** Message square text (Communication). Outline and Solid, drawn at 20 px and fitted to 16. */
export function MessageSquareTextIcon(props: IconProps) {
  return <HairlineIcon {...props} data={data} />;
}
